import type { Config, Context } from '@netlify/functions';
import { getDeployStore, getStore } from '@netlify/blobs';

const STORE_NAME = 'gn-explorer-place-overrides';
const STORE_KEY = 'overrides';

function getOverrideStore(context: Context) {
  if (context.deploy?.context === 'production') {
    return getStore(STORE_NAME, { consistency: 'strong' });
  }

  return getDeployStore(STORE_NAME);
}

function normalizeOverrideMap(input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }

  const output: Record<string, unknown> = {};

  for (const [id, value] of Object.entries(input)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      continue;
    }

    const candidate = value as { id?: unknown };

    if (candidate.id === id) {
      output[id] = value;
    }
  }

  return output;
}

export async function loadPlaceOverrides(context: Context) {
  const store = getOverrideStore(context);
  const stored = await store.get(STORE_KEY, { type: 'json' });

  return {
    store,
    overrides: normalizeOverrideMap(stored),
  };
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
  if (request.method !== 'GET') {
    return new Response('Method not allowed', {
      status: 405,
      headers: {
        Allow: 'GET',
      },
    });
  }

  const { overrides } = await loadPlaceOverrides(context);

  return json({ overrides });
};

export const config: Config = {
  path: '/api/place-overrides',
};
