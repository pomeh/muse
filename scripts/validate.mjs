import { readJson, normalize } from './common.mjs';
const data = await readJson('data/tour.json');
const errors = [];
if (data.schemaVersion !== 1 || !Array.isArray(data.songs) || data.songs.length !== 29) errors.push('Expected schema v1 and 29 songs');
const ids = new Set(), titles = new Set();
for (const s of data.songs || []) {
  if (!/^muse-[a-z0-9-]+$/.test(s.id) || ids.has(s.id)) errors.push(`Invalid or duplicate ID: ${s.id}`);
  ids.add(s.id);
  const key = normalize(s.title || '');
  if (!key || titles.has(key) || !s.album) errors.push(`Missing or duplicate title/album: ${s.id}`);
  titles.add(key);
}
for (const c of data.observations.configurations) for (const id of c.variants) if (!ids.has(id)) errors.push(`Unknown variant: ${id}`);
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Catalogue structure valid; source claims and external matches remain unverified.');
