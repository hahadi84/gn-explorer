import type { Config, Context } from '@netlify/functions';
import { getDeployStore, getStore } from '@netlify/blobs';

interface StatsEventLogEntry {
  id: string;
  type:
    | 'visit'
    | 'pageView'
    | 'schoolSelection'
    | 'categoryView'
    | 'placeView'
    | 'quizComplete'
    | 'adminOpen'
    | 'adminLogin';
  label: string;
  createdAt: string;
  detail?: string;
}

interface SiteStats {
  totalVisits: number;
  dailyVisits: Record<string, number>;
  schoolSelections: Record<string, number>;
  categoryViews: Record<string, number>;
  adminOpens: number;
  pageViews: Record<string, number>;
  placeViews: Record<string, number>;
  quizCompletions: number;
  adminLogins: number;
  recentEvents: StatsEventLogEntry[];
}

type StatsEvent =
  | { type: 'visit' }
  | { type: 'schoolSelection'; schoolName: string }
  | { type: 'categoryView'; category: string }
  | { type: 'pageView'; path: string }
  | { type: 'placeView'; placeId: string; placeName: string }
  | { type: 'quizComplete'; score: number; total: number }
  | { type: 'adminOpen' }
  | { type: 'adminLogin' };

const STORE_NAME = 'gn-explorer-site-stats';
const STORE_KEY = 'aggregate';
const RECENT_EVENT_LIMIT = 50;

function createEmptyStats(): SiteStats {
  return {
    totalVisits: 0,
    dailyVisits: {},
    schoolSelections: {},
    categoryViews: {},
    adminOpens: 0,
    pageViews: {},
    placeViews: {},
    quizCompletions: 0,
    adminLogins: 0,
    recentEvents: [],
  };
}

function todayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function bumpRecord(record: Record<string, number>, key: string) {
  return {
    ...record,
    [key]: (record[key] ?? 0) + 1,
  };
}

function normalizeNumberRecord(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }

  const output: Record<string, number> = {};

  for (const [key, value] of Object.entries(input)) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      output[key] = value;
    }
  }

  return output;
}

function normalizeRecentEvents(input: unknown) {
  if (!Array.isArray(input)) {
    return [];
  }

  return input
    .filter((entry): entry is StatsEventLogEntry => {
      if (!entry || typeof entry !== 'object') {
        return false;
      }

      const candidate = entry as Partial<StatsEventLogEntry>;

      return (
        typeof candidate.id === 'string' &&
        typeof candidate.type === 'string' &&
        typeof candidate.label === 'string' &&
        typeof candidate.createdAt === 'string'
      );
    })
    .slice(0, RECENT_EVENT_LIMIT);
}

export function normalizeStats(input: unknown): SiteStats {
  const empty = createEmptyStats();

  if (!input || typeof input !== 'object') {
    return empty;
  }

  const candidate = input as Partial<SiteStats>;

  return {
    totalVisits:
      typeof candidate.totalVisits === 'number' ? candidate.totalVisits : 0,
    dailyVisits: normalizeNumberRecord(candidate.dailyVisits),
    schoolSelections: normalizeNumberRecord(candidate.schoolSelections),
    categoryViews: normalizeNumberRecord(candidate.categoryViews),
    adminOpens:
      typeof candidate.adminOpens === 'number' ? candidate.adminOpens : 0,
    pageViews: normalizeNumberRecord(candidate.pageViews),
    placeViews: normalizeNumberRecord(candidate.placeViews),
    quizCompletions:
      typeof candidate.quizCompletions === 'number'
        ? candidate.quizCompletions
        : 0,
    adminLogins:
      typeof candidate.adminLogins === 'number' ? candidate.adminLogins : 0,
    recentEvents: normalizeRecentEvents(candidate.recentEvents),
  };
}

function eventLabel(event: StatsEvent) {
  switch (event.type) {
    case 'visit':
      return { label: '방문', detail: '새 세션 방문' };
    case 'pageView':
      return { label: '페이지 조회', detail: event.path };
    case 'schoolSelection':
      return { label: '학교 선택', detail: event.schoolName };
    case 'categoryView':
      return { label: '카테고리 조회', detail: event.category };
    case 'placeView':
      return { label: '장소 조회', detail: event.placeName || event.placeId };
    case 'quizComplete':
      return { label: '퀴즈 완료', detail: `${event.score}/${event.total}` };
    case 'adminOpen':
      return { label: '관리자 접근', detail: '관리자 화면 열림' };
    case 'adminLogin':
      return { label: '관리자 로그인', detail: '로그인 성공' };
    default:
      return { label: '이벤트', detail: undefined };
  }
}

function appendEvent(stats: SiteStats, event: StatsEvent) {
  const { label, detail } = eventLabel(event);
  const entry: StatsEventLogEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: event.type,
    label,
    detail,
    createdAt: new Date().toISOString(),
  };

  return [entry, ...stats.recentEvents].slice(0, RECENT_EVENT_LIMIT);
}

export function applyStatsEvent(stats: SiteStats, event: StatsEvent): SiteStats {
  const withLog = {
    ...stats,
    recentEvents: appendEvent(stats, event),
  };

  switch (event.type) {
    case 'visit':
      return {
        ...withLog,
        totalVisits: stats.totalVisits + 1,
        dailyVisits: bumpRecord(stats.dailyVisits, todayKey()),
      };
    case 'schoolSelection':
      return {
        ...withLog,
        schoolSelections: bumpRecord(stats.schoolSelections, event.schoolName),
      };
    case 'categoryView':
      return {
        ...withLog,
        categoryViews: bumpRecord(stats.categoryViews, event.category),
      };
    case 'pageView':
      return {
        ...withLog,
        pageViews: bumpRecord(stats.pageViews, event.path),
      };
    case 'placeView':
      return {
        ...withLog,
        placeViews: bumpRecord(stats.placeViews, event.placeName || event.placeId),
      };
    case 'quizComplete':
      return {
        ...withLog,
        quizCompletions: stats.quizCompletions + 1,
      };
    case 'adminOpen':
      return {
        ...withLog,
        adminOpens: stats.adminOpens + 1,
      };
    case 'adminLogin':
      return {
        ...withLog,
        adminLogins: stats.adminLogins + 1,
      };
    default:
      return stats;
  }
}

function asTrimmedString(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export function parseStatsEvent(input: unknown): StatsEvent | null {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const event = input as Partial<StatsEvent>;

  if (
    event.type === 'visit' ||
    event.type === 'adminOpen' ||
    event.type === 'adminLogin'
  ) {
    return { type: event.type };
  }

  if (event.type === 'schoolSelection') {
    const schoolName = asTrimmedString((event as { schoolName?: unknown }).schoolName);

    return schoolName ? { type: 'schoolSelection', schoolName } : null;
  }

  if (event.type === 'categoryView') {
    const category = asTrimmedString((event as { category?: unknown }).category);

    return category ? { type: 'categoryView', category } : null;
  }

  if (event.type === 'pageView') {
    const path = asTrimmedString((event as { path?: unknown }).path);

    return path ? { type: 'pageView', path } : null;
  }

  if (event.type === 'placeView') {
    const placeId = asTrimmedString((event as { placeId?: unknown }).placeId);
    const placeName = asTrimmedString((event as { placeName?: unknown }).placeName);

    return placeId || placeName
      ? { type: 'placeView', placeId, placeName: placeName || placeId }
      : null;
  }

  if (event.type === 'quizComplete') {
    const { score, total } = event as { score?: unknown; total?: unknown };

    if (
      typeof score === 'number' &&
      Number.isFinite(score) &&
      typeof total === 'number' &&
      Number.isFinite(total)
    ) {
      return { type: 'quizComplete', score, total };
    }
  }

  return null;
}

export function getStatsStore(context: Context) {
  if (context.deploy?.context === 'production') {
    return getStore(STORE_NAME, { consistency: 'strong' });
  }

  return getDeployStore(STORE_NAME);
}

export async function loadStats(context: Context) {
  const store = getStatsStore(context);
  const stored = await store.get(STORE_KEY, { type: 'json' });

  return {
    store,
    stats: normalizeStats(stored),
  };
}

export async function recordStatsEvent(context: Context, event: StatsEvent) {
  const { store, stats } = await loadStats(context);
  const nextStats = applyStatsEvent(stats, event);

  await store.setJSON(STORE_KEY, nextStats);

  return nextStats;
}

function json(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export default async (request: Request, context: Context) => {
  if (request.method === 'GET') {
    const { stats } = await loadStats(context);
    return json({ stats });
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', {
      status: 405,
      headers: {
        Allow: 'GET, POST',
      },
    });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400);
  }

  const event = parseStatsEvent(body);

  if (!event) {
    return json({ error: 'Invalid stats event.' }, 400);
  }

  const stats = await recordStatsEvent(context, event);

  return json({ stats });
};

export const config: Config = {
  path: '/api/site-stats',
};
