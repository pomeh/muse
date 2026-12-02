import { readFile } from 'node:fs/promises';
export const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
export const normalize = s => s.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Metadata-only classification; ambiguous versions remain unresolved.
export function classify(song, records) {
  const exact = records.filter(r => normalize(r.artistName || '') === 'muse' && normalize(r.trackName || '') === normalize(song.title));
  if (!exact.length) return { status: 'no_exact_match', candidates: 0 };
  const album = exact.filter(r => normalize(r.albumName || '') === normalize(song.album));
  const pool = album.length ? album : exact;
  if (pool.length !== 1 || !album.length) return { status: 'ambiguous', candidates: pool.length, anySynced: pool.some(r => !!r.syncedLyrics), anyPlain: pool.some(r => !!r.plainLyrics), anyInstrumental: pool.some(r => r.instrumental === true), exactAlbum: album.length > 0 };
  const r = pool[0];
  return { status: 'candidate', candidates: 1, hasSynced: !!r.syncedLyrics, hasPlain: !!r.plainLyrics, instrumental: r.instrumental === true, versionVerified: false };
}
