import type { Config, Context } from '@netlify/functions';
import { getDeployStore, getStore } from '@netlify/blobs';
import { Buffer } from 'node:buffer';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from 'node:process';

import { seedData } from '../../src/data/seed';
import { loadStats, recordStatsEvent } from './site-stats.mts';
import type {
  Place,
  PlaceOverride,
  PlaceOverrideMap,
  PlaceCategory,
} from '../../src/types';

const OVERRIDE_STORE_NAME = 'gn-explorer-place-overrides';
const OVERRIDE_STORE_KEY = 'overrides';
const SESSION_COOKIE = 'gn_admin_session';
const SESSION_SECONDS = 60 * 60 * 8;
const COORDINATE_STATUSES = new Set(['verified', 'approximate', 'needs_review']);

type JsonHeaders = Record<string, string>;

function getEnv(name: string) {
  const maybeNetlify = globalThis as typeof globalThis & {
    Netlify?: {
      env?: {
        get: (key: string) => string | undefined;
      };
    };
  };

  return maybeNetlify.Netlify?.env?.get(name) ?? env[name];
}

function json(data: object, status = 200, extraHeaders: JsonHeaders = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getOverrideStore(context: Context) {
  if (context.deploy?.context === 'production') {
    return getStore(OVERRIDE_STORE_NAME, { consistency: 'strong' });
  }

  return getDeployStore(OVERRIDE_STORE_NAME);
}

function normalizeOverrides(input: unknown): PlaceOverrideMap {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }

  const output: PlaceOverrideMap = {};

  for (const [id, value] of Object.entries(input)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      continue;
    }

    const candidate = value as PlaceOverride;

    if (candidate.id === id) {
      output[id] = candidate;
    }
  }

  return output;
}

async function loadOverrides(context: Context) {
  const store = getOverrideStore(context);
  const stored = await store.get(OVERRIDE_STORE_KEY, { type: 'json' });

  return {
    store,
    overrides: normalizeOverrides(stored),
  };
}

function mergePlaces(overrides: PlaceOverrideMap) {
  return seedData.places.map((place) => ({
    ...place,
    ...(overrides[place.id] ?? {}),
  }));
}

function parseCookies(request: Request) {
  const header = request.headers.get('cookie') ?? '';
  const cookies: Record<string, string> = {};

  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');

    if (name) {
      cookies[name] = decodeURIComponent(rest.join('='));
    }
  }

  return cookies;
}

function signPayload(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function createSessionToken(secret: string) {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      iat: now,
      exp: now + SESSION_SECONDS,
    }),
  ).toString('base64url');

  return `${payload}.${signPayload(payload, secret)}`;
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function isValidSessionToken(token: string | undefined, secret: string) {
  if (!token) {
    return false;
  }

  const [payload, signature] = token.split('.');

  if (!payload || !signature) {
    return false;
  }

  if (!safeEqual(signature, signPayload(payload, secret))) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      exp?: unknown;
    };

    return typeof decoded.exp === 'number' && decoded.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

function sessionCookie(token: string, request: Request) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';

  return [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_SECONDS}`,
    'HttpOnly',
    'SameSite=Lax',
    secure,
  ].join('; ');
}

function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}

function getSessionSecret() {
  return getEnv('ADMIN_SESSION_SECRET')?.trim() ?? '';
}

function getAdminPassword() {
  return getEnv('ADMIN_PASSWORD')?.trim() ?? '';
}

function ensureConfigured() {
  if (!getAdminPassword() || !getSessionSecret()) {
    return json({ error: '관리자 환경 변수가 설정되지 않았습니다.' }, 503);
  }

  return null;
}

function requireAuth(request: Request) {
  const secret = getSessionSecret();
  const token = parseCookies(request)[SESSION_COOKIE];

  return isValidSessionToken(token, secret);
}

function isObject(input: unknown): input is Record<string, unknown> {
  return !!input && typeof input === 'object' && !Array.isArray(input);
}

function stringValue(input: unknown) {
  return typeof input === 'string' ? input.trim() : '';
}

function optionalString(input: unknown) {
  const value = stringValue(input);

  return value || undefined;
}

function numberValue(input: unknown) {
  if (typeof input === 'number') {
    return input;
  }

  if (typeof input === 'string') {
    return Number(input);
  }

  return Number.NaN;
}

function isValidUrl(value: string) {
  try {
    const parsed = new URL(value);

    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeKeywords(input: unknown, errors: string[]) {
  if (input === undefined) {
    return undefined;
  }

  if (!Array.isArray(input)) {
    errors.push('핵심 낱말은 문자열 배열이어야 합니다.');
    return undefined;
  }

  return input.map(stringValue).filter(Boolean);
}

function sanitizeSourceLinks(input: unknown, errors: string[]) {
  if (input === undefined) {
    return undefined;
  }

  if (!Array.isArray(input)) {
    errors.push('출처 링크는 제목과 URL 목록이어야 합니다.');
    return undefined;
  }

  const links: NonNullable<Place['sourceLinks']> = [];

  input.forEach((entry, index) => {
    if (!isObject(entry)) {
      errors.push(`출처 링크 ${index + 1}번 형식이 올바르지 않습니다.`);
      return;
    }

    const title = stringValue(entry.title);
    const url = stringValue(entry.url);

    if (!title && !url) {
      return;
    }

    if (!title || !url || !isValidUrl(url)) {
      errors.push(`출처 링크 ${index + 1}번의 제목 또는 URL을 확인하세요.`);
      return;
    }

    links.push({ title, url });
  });

  return links;
}

function requireText(
  body: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
) {
  const value = stringValue(body[field]);

  if (!value) {
    errors.push(`${label}은(는) 필수입니다.`);
  }

  return value;
}

function sanitizeOverride(input: unknown, basePlace: Place) {
  const errors: string[] = [];

  if (!isObject(input)) {
    return {
      errors: ['요청 본문에 override 객체가 필요합니다.'],
      override: null,
    };
  }

  const rawOverride = isObject(input.override) ? input.override : input;
  const knownCategories = new Set(seedData.places.map((place) => place.category));
  const lat = numberValue(rawOverride.lat);
  const lng = numberValue(rawOverride.lng);
  const category = requireText(rawOverride, 'category', '카테고리', errors);
  const coordinateStatus = requireText(
    rawOverride,
    'coordinateStatus',
    '좌표 상태',
    errors,
  );
  const keywords = sanitizeKeywords(rawOverride.keywords, errors);
  const sourceLinks = sanitizeSourceLinks(rawOverride.sourceLinks, errors);
  const learnMoreUrl = optionalString(rawOverride.learnMoreUrl);
  const coordinateSourceUrl = optionalString(rawOverride.coordinateSourceUrl);

  if (!Number.isFinite(lat) || lat < 33 || lat > 39) {
    errors.push('위도는 33~39 사이의 숫자여야 합니다.');
  }

  if (!Number.isFinite(lng) || lng < 124 || lng > 132) {
    errors.push('경도는 124~132 사이의 숫자여야 합니다.');
  }

  if (category && !knownCategories.has(category as PlaceCategory)) {
    errors.push('카테고리는 기존 장소 카테고리 중 하나여야 합니다.');
  }

  if (coordinateStatus && !COORDINATE_STATUSES.has(coordinateStatus)) {
    errors.push('좌표 상태 값이 올바르지 않습니다.');
  }

  if (learnMoreUrl && !isValidUrl(learnMoreUrl)) {
    errors.push('자세히 보기 URL 형식이 올바르지 않습니다.');
  }

  if (coordinateSourceUrl && !isValidUrl(coordinateSourceUrl)) {
    errors.push('좌표 근거 URL 형식이 올바르지 않습니다.');
  }

  const override: PlaceOverride = {
    id: basePlace.id,
    name: requireText(rawOverride, 'name', '장소명', errors),
    category: category as PlaceCategory,
    subCategory: requireText(rawOverride, 'subCategory', '세부 카테고리', errors),
    address: requireText(rawOverride, 'address', '주소', errors),
    lat,
    lng,
    mapQuery: requireText(rawOverride, 'mapQuery', '지도 검색어', errors),
    summary: stringValue(rawOverride.summary) || basePlace.summary,
    easyDescription: requireText(
      rawOverride,
      'easyDescription',
      '쉬운 설명',
      errors,
    ),
    importance: requireText(rawOverride, 'importance', '중요성 설명', errors),
    challenge: requireText(rawOverride, 'challenge', '탐험 미션', errors),
    keywords: keywords ?? basePlace.keywords ?? [],
    learnMoreUrl,
    sourceLinks: sourceLinks ?? basePlace.sourceLinks ?? [],
    coordinateStatus: coordinateStatus as Place['coordinateStatus'],
    coordinateBasis: stringValue(rawOverride.coordinateBasis),
    coordinateSourceUrl,
    updatedAt: new Date().toISOString(),
    updatedBy: 'admin',
  };

  return {
    errors,
    override,
  };
}

function placeIdFromPath(pathname: string) {
  const resetMatch = pathname.match(/^\/api\/admin\/places\/([^/]+)\/reset$/);

  if (resetMatch) {
    return {
      id: decodeURIComponent(resetMatch[1]),
      action: 'reset' as const,
    };
  }

  const updateMatch = pathname.match(/^\/api\/admin\/places\/([^/]+)$/);

  if (updateMatch) {
    return {
      id: decodeURIComponent(updateMatch[1]),
      action: 'update' as const,
    };
  }

  return null;
}

async function readJsonBody(request: Request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export default async (request: Request, context: Context) => {
  const configError = ensureConfigured();

  if (configError) {
    return configError;
  }

  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname === '/api/admin/login') {
    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
    }

    const body = await readJsonBody(request);
    const password = isObject(body) ? stringValue(body.password) : '';

    if (!password || !safeEqual(password, getAdminPassword())) {
      return json({ error: '비밀번호가 올바르지 않습니다.' }, 401);
    }

    const token = createSessionToken(getSessionSecret());
    await recordStatsEvent(context, { type: 'adminLogin' });

    return json(
      {
        ok: true,
      },
      200,
      {
        'Set-Cookie': sessionCookie(token, request),
      },
    );
  }

  if (pathname === '/api/admin/logout') {
    return json({ ok: true }, 200, {
      'Set-Cookie': clearSessionCookie(),
    });
  }

  if (pathname === '/api/admin/session') {
    if (request.method !== 'GET') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
    }

    return json({ ok: requireAuth(request) });
  }

  if (!requireAuth(request)) {
    return json({ error: '관리자 인증이 필요합니다.' }, 401);
  }

  if (pathname === '/api/admin/stats') {
    if (request.method !== 'GET') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
    }

    const { stats } = await loadStats(context);

    return json({ stats });
  }

  if (pathname === '/api/admin/places') {
    if (request.method !== 'GET') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
    }

    const { overrides } = await loadOverrides(context);

    return json({
      places: mergePlaces(overrides),
      basePlaces: seedData.places,
      overrides,
    });
  }

  const placeRoute = placeIdFromPath(pathname);

  if (!placeRoute) {
    return json({ error: '관리자 API 경로를 찾을 수 없습니다.' }, 404);
  }

  const basePlace = seedData.places.find((place) => place.id === placeRoute.id);

  if (!basePlace) {
    return json({ error: '장소를 찾을 수 없습니다.' }, 404);
  }

  const { store, overrides } = await loadOverrides(context);

  if (placeRoute.action === 'reset') {
    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
    }

    const nextOverrides = { ...overrides };
    delete nextOverrides[placeRoute.id];
    await store.setJSON(OVERRIDE_STORE_KEY, nextOverrides);

    return json({
      places: mergePlaces(nextOverrides),
      basePlaces: seedData.places,
      overrides: nextOverrides,
    });
  }

  if (request.method !== 'PATCH') {
    return json({ error: 'Method not allowed' }, 405, { Allow: 'PATCH' });
  }

  const body = await readJsonBody(request);
  const { errors, override } = sanitizeOverride(body, basePlace);

  if (!override || errors.length) {
    return json({ error: '장소 정보를 저장할 수 없습니다.', details: errors }, 400);
  }

  const nextOverrides = {
    ...overrides,
    [basePlace.id]: override,
  };

  await store.setJSON(OVERRIDE_STORE_KEY, nextOverrides);

  return json({
    places: mergePlaces(nextOverrides),
    basePlaces: seedData.places,
    overrides: nextOverrides,
    saved: override,
  });
};

export const config: Config = {
  path: [
    '/api/admin/login',
    '/api/admin/logout',
    '/api/admin/session',
    '/api/admin/stats',
    '/api/admin/places',
    '/api/admin/places/:id',
    '/api/admin/places/:id/reset',
  ],
};
