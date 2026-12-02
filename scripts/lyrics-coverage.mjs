import { mkdir, writeFile, rename } from 'node:fs/promises';
import { readJson, classify } from './common.mjs';
const client = process.env.LRCLIB_CLIENT;
if (!client || !/[(@]/.test(client)) throw new Error('Set LRCLIB_CLIENT to an identifying name/version and contact URL or email.');
const catalog = await readJson('data/tour.json');
const output = { checkedAt: new Date().toISOString(), source: 'https://lrclib.net/docs', songs: [] };
await mkdir('reports/private', { recursive: true });
for (const song of catalog.songs) {
  const url = new URL('https://lrclib.net/api/search');
  url.searchParams.set('artist_name', 'Muse'); url.searchParams.set('track_name', song.title);
  try {
    const response = await fetch(url, { headers: { 'User-Agent': client }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}${response.headers.get('retry-after') ? ` Retry-After: ${response.headers.get('retry-after')}` : ''}`);
    const records = await response.json();
    if (!Array.isArray(records)) throw new Error('Unexpected response');
    output.songs.push({ songId: song.id, ...classify(song, records) });
  } catch (error) {
    output.songs.push({ songId: song.id, status: 'error', error: String(error.message) });
    // Stop on any failure rather than risk continuing after throttling.
    await writeFile('reports/private/lyrics-coverage.partial.json', JSON.stringify(output, null, 2) + '\n');
    throw error;
  }
  await writeFile('reports/private/lyrics-coverage.partial.json', JSON.stringify(output, null, 2) + '\n');
  await new Promise(resolve => setTimeout(resolve, 2000));
}
await rename('reports/private/lyrics-coverage.partial.json', 'reports/private/lyrics-coverage.json');
console.log('Metadata-only candidate report: reports/private/lyrics-coverage.json');
