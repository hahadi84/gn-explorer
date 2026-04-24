import type { LocalStats, Place, PlaceOverride, PlaceOverrideMap } from '../types';

export interface AdminPlacesPayload {
  places: Place[];
  basePlaces: Place[];
  overrides: PlaceOverrideMap;
  saved?: PlaceOverride;
}

interface AdminStatsPayload {
  stats: LocalStats;
}

interface AdminLoginPayload {
  ok: boolean;
}

interface AdminSessionPayload {
  ok: boolean;
}

export class AdminApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.details = details;
  }
}

async function readJson<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as {
    error?: unknown;
    details?: unknown;
  };

  if (!response.ok) {
    const details = Array.isArray(payload.details)
      ? payload.details.filter((item): item is string => typeof item === 'string')
      : [];
    const message =
      typeof payload.error === 'string'
        ? payload.error
        : `관리자 API 요청 실패: ${response.status}`;

    throw new AdminApiError(message, response.status, details);
  }

  return payload as T;
}

async function requestJson<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  return readJson<T>(response);
}

export async function loginAdmin(password: string) {
  return requestJson<AdminLoginPayload>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export async function checkAdminSession() {
  return requestJson<AdminSessionPayload>('/api/admin/session');
}

export async function logoutAdmin() {
  return requestJson<AdminLoginPayload>('/api/admin/logout', {
    method: 'POST',
  });
}

export async function fetchAdminStats() {
  const payload = await requestJson<AdminStatsPayload>('/api/admin/stats');

  return payload.stats;
}

export async function fetchAdminPlaces() {
  return requestJson<AdminPlacesPayload>('/api/admin/places');
}

export async function saveAdminPlace(placeId: string, override: PlaceOverride) {
  return requestJson<AdminPlacesPayload>(
    `/api/admin/places/${encodeURIComponent(placeId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ override }),
    },
  );
}

export async function resetAdminPlace(placeId: string) {
  return requestJson<AdminPlacesPayload>(
    `/api/admin/places/${encodeURIComponent(placeId)}/reset`,
    {
      method: 'POST',
    },
  );
}
