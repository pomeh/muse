import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readJson, normalize } from './common.mjs';
const tour = await readJson('data/tour.json');
const albums = await readJson('data/private/studio-albums.json');
const output = [];
for (const song of tour.songs) {
  const search = await readJson(`data/private/lrclib/${song.id}.json`);
  const matches = albums.albums.flatMap(album => album.tracks.filter(track => track.songId === song.id && track.tourMatch).map(track => ({album: album.title, durationSeconds: track.durationMs / 1000, recordingId: track.recordingId})));
  const reference = matches.find(match => normalize(match.album) === normalize(song.album)) ?? null;
  const candidates = search.candidates.map(c => ({
    id: c.id, album: c.album, durationSeconds: c.durationSeconds, exactAlbum: c.exactAlbum,
    durationDifferenceSeconds: reference && Number.isFinite(c.durationSeconds) ? Math.round(Math.abs(reference.durationSeconds - c.durationSeconds) * 10) / 10 : null,
    instrumental: c.instrumental, hasPlain: Boolean(c.plainLyrics), hasSynced: Boolean(c.syncedLyrics),
    plainDigest: c.plainLyrics ? createHash('sha256').update(c.plainLyrics.trim()).digest('hex') : null,
    source: c.source
  })).sort((a, b) => Number(b.exactAlbum) - Number(a.exactAlbum) || (a.durationDifferenceSeconds ?? Infinity) - (b.durationDifferenceSeconds ?? Infinity) || Number(b.hasSynced) - Number(a.hasSynced));
  output.push({songId:song.id, title:song.title, reference, candidates});
}
await mkdir('reports/private', {recursive:true, mode:0o700});
await writeFile('reports/private/lyrics-tour-review.json', JSON.stringify({generatedAt:new Date().toISOString(), note:'Metadata only; ranking is not verification. Text fingerprints detect exact matches only.', songs:output}, null, 2) + '\n', {mode:0o600});
console.log(`Tour review: ${output.length} songs; reports/private/lyrics-tour-review.json`);
