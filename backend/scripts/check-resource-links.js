// Checks that every curated learning-resource and project URL still resolves.
//   npm run check:links
// Exit code 1 if any link is definitely broken (404/410/DNS failure).
// Some sites block automated requests (403/429); those are reported as "check manually".
const resources = require('../prisma/data/resources');
const projects = require('../prisma/data/projects');

const TIMEOUT_MS = 15000;
const CONCURRENCY = 8;
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; NoCapSkills-link-checker/1.0)',
  Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
};

function collect() {
  const urls = new Map(); // url -> where used
  const add = (url, where) => urls.set(url, [...(urls.get(url) || []), where]);
  for (const [skill, list] of Object.entries(resources)) for (const r of list) add(r.url, `resource:${skill}`);
  for (const p of projects) if (p.resourceUrl) add(p.resourceUrl, `project:${p.slug}`);
  return urls;
}

async function check(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (res.body) await res.body.cancel().catch(() => {});
      if (res.ok) return { status: res.status, verdict: 'ok', finalUrl: res.url };
      if (method === 'HEAD' && [403, 404, 405, 429, 501].includes(res.status)) continue; // retry with GET
      if ([404, 410].includes(res.status)) return { status: res.status, verdict: 'broken' };
      return { status: res.status, verdict: 'manual' };
    } catch (err) {
      if (method === 'HEAD') continue;
      return { status: err.cause?.code || err.name, verdict: err.name === 'TimeoutError' ? 'manual' : 'broken' };
    }
  }
  return { status: '?', verdict: 'manual' };
}

async function main() {
  const urls = [...collect().entries()];
  const results = [];
  let index = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (index < urls.length) {
        const [url, where] = urls[index++];
        results.push({ url, where, ...(await check(url)) });
      }
    }),
  );
  const by = (v) => results.filter((r) => r.verdict === v);
  for (const r of by('broken')) console.log(`BROKEN  ${r.status}  ${r.url}  (${r.where.join(', ')})`);
  for (const r of by('manual')) console.log(`CHECK   ${r.status}  ${r.url}  (${r.where.join(', ')})`);
  for (const r of by('ok')) {
    if (r.finalUrl && new URL(r.finalUrl).hostname !== new URL(r.url).hostname) {
      console.log(`MOVED   ${r.url} -> ${r.finalUrl}`);
    }
  }
  console.log(`\n${results.length} URLs: ${by('ok').length} ok, ${by('manual').length} need a manual check, ${by('broken').length} broken.`);
  if (by('broken').length) process.exit(1);
}

main();
