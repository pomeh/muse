import { mkdir, readFile, writeFile, link, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { normalize, readJson } from './common.mjs';

// A search result is evidence, not an accepted version or permission to publish.
export async function collectSong(song, { outputDir, client, fetcher = fetch, now = () => new Date() }) {
  if (!/^[a-z0-9-]+$/.test(song.id)) throw new Error('Invalid song ID');
  await mkdir(outputDir, { recursive: true, mode: 0o700 });
  const path = join(outputDir, `${song.id}.json`);
  try { await readFile(path); return 'existing'; } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const url = new URL('https://lrclib.net/api/search');
  url.searchParams.set('artist_name', 'Muse');
  url.searchParams.set('track_name', song.title);
  const response = await fetcher(url, { headers: { 'User-Agent': client }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}${response.headers.get('retry-after') ? ` Retry-After: ${response.headers.get('retry-after')}` : ''}`);
  const records = await response.json();
  if (!Array.isArray(records)) throw new Error('Unexpected response');
  const candidates = records.filter(r => typeof r.artistName === 'string' && typeof r.trackName === 'string' && normalize(r.artistName) === 'muse' && normalize(r.trackName) === normalize(song.title)).map(r => ({
    id: r.id, artist: r.artistName, title: r.trackName, album: r.albumName, durationSeconds: r.duration,
    instrumental: r.instrumental === true, plainLyrics: r.plainLyrics ?? null, syncedLyrics: r.syncedLyrics ?? null,
    exactAlbum: typeof r.albumName === 'string' && typeof song.album === 'string' && normalize(r.albumName) === normalize(song.album),
    source: `https://lrclib.net/api/get/${r.id}`
  }));
  if (candidates.some(r => !Number.isSafeInteger(r.id) || r.id < 1)) throw new Error('Invalid LRCLIB record ID');
  const result = { schemaVersion: 1, songId: song.id, query: { artist: 'Muse', title: song.title, album: song.album }, searchedAt: now().toISOString(), source: url.toString(), status: candidates.length ? 'review_required' : 'no_exact_match', versionVerified: false, publicationPermission: 'unverified', candidates };
  // Write a complete temporary file then link exclusively: concurrent runs cannot replace a result.
  const temp = join(outputDir, `.${song.id}.${randomUUID()}.tmp`);
  try {
    await writeFile(temp, JSON.stringify(result, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    try { await link(temp, path); } catch (error) { if (error.code === 'EEXIST') return 'existing'; throw error; }
  } finally { await unlink(temp).catch(error => { if (error.code !== 'ENOENT') throw error; }); }
  return result.status;
}

export function catalogQueries(tour, catalog) {
  const seen = new Set(tour.map(song => normalize(song.title)));
  const result = [];
  for (const song of catalog) {
    if (!song?.id || typeof song.title !== 'string' || /(?:\(|\s[-–—]\s)\s*(?:live\b|concert\b|acoustic session\b)/i.test(song.title)) continue;
    const key = normalize(song.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(song);
  }
  return result;
}

export async function collectTour({ catalogPath = 'data/tour.json', additionalCatalogPath = 'data/private/catalog.json', scope = 'tour', outputDir = 'data/private/lrclib', client, fetcher = fetch, delay = () => new Promise(resolve => setTimeout(resolve, 2000)), log = console.log }) {
  if (!client || !/[(@]/.test(client)) throw new Error('Set LRCLIB_CLIENT to an identifying name/version and contact URL or email.');
  const catalog = await readJson(catalogPath);
  if (!['tour', 'catalog'].includes(scope)) throw new Error('Invalid scope');
  const songs = scope === 'tour' ? catalog.songs : catalogQueries(catalog.songs, (await readJson(additionalCatalogPath)).songs);
  for (const [index, song] of songs.entries()) {
    const status = await collectSong(song, { outputDir, client, fetcher });
    log(`${index + 1}/${songs.length} ${song.id}: ${status}`);
    if (status !== 'existing') await delay();
  }
}
