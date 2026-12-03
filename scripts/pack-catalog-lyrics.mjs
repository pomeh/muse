import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { prepareCatalog, validateCatalog } from '../src/catalog.js';
import { validateLyricsPack } from '../src/lyrics-pack.js';
import { normalize } from './common.mjs';
import { parseLrc } from './lrc.mjs';

const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
const catalog = prepareCatalog(JSON.parse(await readFile('data/private/catalog.json', 'utf8')), tour.songs);
const searches = await Promise.all((await readdir('data/private/lrclib')).filter(name => name.endsWith('.json')).map(async name => JSON.parse(await readFile(`data/private/lrclib/${name}`, 'utf8'))));
const byTitle = new Map(searches.filter(search => search.query?.title).map(search => [normalize(search.query.title), search]));
const lyrics = [];
for (const song of catalog.songs) {
  const search = byTitle.get(normalize(song.title));
  if (!search) continue;
  const releases = new Set(song.releases.map(normalize));
  const candidates = search.candidates.filter(c => !c.instrumental && (c.syncedLyrics || c.plainLyrics) && typeof c.album === 'string' && releases.has(normalize(c.album)));
  if (!candidates.length) continue;
  // Album match is evidence, not proof: prefer synchronized results, retaining the source.
  candidates.sort((a, b) => Number(Boolean(b.syncedLyrics)) - Number(Boolean(a.syncedLyrics)) || a.id - b.id);
  for (const candidate of candidates) {
    let lines, syncType = 'line';
    try { lines = candidate.syncedLyrics ? parseLrc(candidate.syncedLyrics) : null; } catch { lines = null; }
    if (!lines?.some(line => line.text.trim())) {
      if (!candidate.plainLyrics) continue;
      syncType = 'none';
      lines = candidate.plainLyrics.split(/\r?\n/).map(text => ({text, startMs:null}));
    }
    if (!lines.some(line => line.text.trim())) continue;
    lyrics.push({schemaVersion:1, songId:song.id, syncType, source:candidate.source, versionVerified:false, selectionReason:'Exact title and release; version and text unverified', lines});
    break;
  }
}
const pack = {schemaVersion:1, tourId:tour.tourId, status:'provisional', catalog, lyrics};
validateCatalog(catalog, tour.songs);
validateLyricsPack(pack, catalog.songs, tour.tourId);
await mkdir('public/data', {recursive:true});
const temp = `public/data/.catalog-lyrics-${randomUUID()}.tmp`;
try { await writeFile(temp, JSON.stringify(pack) + '\n', {mode:0o600}); await rename(temp, 'public/data/catalog-lyrics.json'); }
finally { await rm(temp, {force:true}); }
console.log(`Prepared ${lyrics.length} provisional lyrics for ${catalog.songs.length} catalog entries; ${catalog.songs.length - lyrics.length} remain unavailable.`);
