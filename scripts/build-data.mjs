import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { readJson } from './common.mjs';
import { validateTour } from './validation.mjs';
// Metadata only. A complete immutable release is staged before the pointer changes.
const tour = await readJson('data/tour.json');
const errors = validateTour(tour);
if (errors.length) throw new Error(errors.join('\n'));
const root = 'public/data', staging = `${root}/.staging-${randomUUID()}`;
const bytes = Buffer.from(JSON.stringify({ schemaVersion: 1, tourId: tour.tourId, songs: tour.songs.map(song => ({ ...song, artist: 'Muse', instrumental: null, sources: [{ provider: 'PROJECT_SPEC.md', status: 'provisional' }] })) }, null, 2) + '\n');
const hash = createHash('sha256').update(bytes).digest('hex');
const release = `catalog-${hash}`;
await mkdir(staging, { recursive: true });
try {
  await writeFile(`${staging}/catalog.json`, bytes);
  try { await rename(staging, `${root}/${release}`); }
  catch (error) {
    if (!['EEXIST', 'ENOTEMPTY'].includes(error.code)) throw error;
    const existing = await readFile(`${root}/${release}/catalog.json`);
    if (!existing.equals(bytes)) throw new Error('Existing release does not match checksum');
    await rm(staging, { recursive: true });
  }
  const manifest = { schemaVersion: 1, catalog: { url: `${release}/catalog.json`, sha256: hash, sizeBytes: bytes.length }, completeness: 'provisional-tour-metadata-only' };
  const temp = `${root}/.manifest-${randomUUID()}`;
  try { await writeFile(temp, JSON.stringify(manifest, null, 2) + '\n'); await rename(temp, `${root}/manifest.json`); }
  finally { await rm(temp, { force: true }); }
  console.log(`Published metadata-only catalog ${hash}`);
} finally { await rm(staging, { recursive: true, force: true }); }
