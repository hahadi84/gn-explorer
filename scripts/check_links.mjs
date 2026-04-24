import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['src/data', 'src/pages', 'src/components'];
const URL_PATTERN = /https?:\/\/[^'"`)\]\s<>]+/g;
const TIMEOUT_MS = 5000;
const CONCURRENCY = 10;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const next = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return walk(next);
    }

    if (!/\.(ts|tsx|json|mjs|js)$/.test(entry.name)) {
      return [];
    }

    return [next];
  });
}

function collectUrls() {
  const urls = new Map();

  for (const dir of SCAN_DIRS) {
    const fullDir = path.join(ROOT, dir);

    if (!fs.existsSync(fullDir)) {
      continue;
    }

    for (const file of walk(fullDir)) {
      const text = fs.readFileSync(file, 'utf8');
      const matches = text.match(URL_PATTERN) ?? [];

      for (const raw of matches) {
        const url = raw.replace(/[.,;]+$/, '');
        const current = urls.get(url) ?? [];
        current.push(path.relative(ROOT, file));
        urls.set(url, current);
      }
    }
  }

  return [...urls.entries()].map(([url, files]) => ({
    url,
    files: [...new Set(files)],
  }));
}

async function requestWithTimeout(url, method) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'gn-explorer-link-check/1.0',
      },
    });

    return {
      status: response.status,
      ok: response.status >= 200 && response.status < 400,
      method,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function checkUrl(item) {
  try {
    const head = await requestWithTimeout(item.url, 'HEAD');

    if (head.ok || ![400, 403, 405, 406, 501].includes(head.status)) {
      return { ...item, ...head, result: head.ok ? 'ok' : 'error' };
    }

    const get = await requestWithTimeout(item.url, 'GET');
    return { ...item, ...get, result: get.ok ? 'ok' : 'error' };
  } catch (error) {
    try {
      const get = await requestWithTimeout(item.url, 'GET');
      return { ...item, ...get, result: get.ok ? 'ok' : 'error' };
    } catch (fallbackError) {
      return {
        ...item,
        status: null,
        method: 'HEAD/GET',
        result: 'needs_review',
        error:
          fallbackError instanceof Error
            ? fallbackError.message
            : String(fallbackError),
      };
    }
  }
}

async function main() {
  const items = collectUrls();
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await checkUrl(items[index]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => worker()),
  );

  const summary = results.reduce(
    (acc, item) => {
      acc[item.result] += 1;
      return acc;
    },
    { ok: 0, error: 0, needs_review: 0 },
  );

  console.log(
    JSON.stringify(
      {
        checked: results.length,
        summary,
        issues: results
          .filter((item) => item.result !== 'ok')
          .map((item) => ({
            url: item.url,
            result: item.result,
            status: item.status,
            files: item.files,
            error: item.error,
          })),
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
