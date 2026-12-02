import { readFile, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { validateLyricsPack } from '../src/lyrics-pack.js';
import { validateTour } from './validation.mjs';

// Explicit local staging; never run as part of the application build.
const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
const errors = validateTour(tour);
if (errors.length) throw new Error(errors.join('\n'));
const lyrics = await Promise.all(tour.songs.map(async song => {
  const item = JSON.parse(await readFile(join('data/private/lyrics', `${song.id}.json`), 'utf8'));
  if (item.songId !== song.id) throw new Error(`Incorrect song ID in ${song.id}`);
  return item;
}));
const pack = { schemaVersion: 1, tourId: tour.tourId, status: 'provisional', lyrics };
validateLyricsPack(pack, tour.songs, tour.tourId);
const dir = 'public/data';
await mkdir(dir, { recursive: true });
const temporary = join(dir, `.lyrics-${randomUUID()}.tmp`);
try {
  await writeFile(temporary, JSON.stringify(pack) + '\n', { mode: 0o600 });
  await rename(temporary, join(dir, 'lyrics-tour.json'));
} finally { await rm(temporary, { force: true }); }
console.log(`Prepared ${lyrics.length} provisional lyrics for local static serving.`);
