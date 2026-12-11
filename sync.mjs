import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// Read-only mirror of https://ipo-hunter.ipo-hunter.workers.dev
// Only the free-site allowlist is fetched: index.html, ipos.json, teaser PDFs, thumbs.
const BASE = 'https://ipo-hunter.ipo-hunter.workers.dev';
const ROOT = process.cwd();
const ALLOW = [
  /^[a-z0-9][a-z0-9-]*-teaser\.pdf$/,
  /^thumbs\/[a-z0-9][a-z0-9-]*-teaser\.jpg$/,
];

async function get(path) {
  const res = await fetch(BASE + path, {
    headers: { 'user-agent': 'ipo-hunter-mirror/1.0' },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return res;
}

const index = await get('/index.html').then((r) => r.text());
const dataText = await get('/ipos.json').then((r) => r.text());
const data = JSON.parse(dataText);
if (!Array.isArray(data.ipos) || data.ipos.length < 100) {
  throw new Error(`implausible dataset: ${data.ipos?.length} rows`);
}

await writeFile(join(ROOT, 'index.html'), index);
await writeFile(join(ROOT, 'ipos.json'), dataText);

const assets = new Set();
for (const row of data.ipos) {
  if (row.teaser) assets.add(row.teaser);
  if (row.thumb) assets.add(row.thumb);
}
for (const name of assets) {
  if (!ALLOW.some((re) => re.test(name))) {
    throw new Error(`refusing unexpected asset: ${name}`);
  }
  const buf = Buffer.from(await get('/' + name).then((r) => r.arrayBuffer()));
  const dest = join(ROOT, name);
  await mkdir(dirname(dest), { recursive: true });
  await writeFile(dest, buf);
}
await writeFile(join(ROOT, '.nojekyll'), '');
console.log(`mirrored ${data.ipos.length} rows, ${assets.size} assets, as_of ${data.as_of}`);
