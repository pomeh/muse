import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { normalize, readJson } from './common.mjs';
const artistId = '9c9f1380-2516-4fc9-a3e6-f9f61941d090'; // MusicBrainz: Muse, UK rock band
const client = process.env.LRCLIB_CLIENT;
if (!client || !/[(@]/.test(client)) throw new Error('Set LRCLIB_CLIENT to an application name/version and real contact URL or email');
const recordings = [], seen = new Set();
let offset = 0, expected;
for (;;) {
  const url = new URL('https://musicbrainz.org/ws/2/recording');
  for (const [k,v] of Object.entries({artist:artistId,fmt:'json',limit:100,offset})) url.searchParams.set(k, String(v));
  let response;
  for (let attempt = 0; attempt < 4; attempt++) {
    response = await fetch(url, {headers:{'User-Agent':client,Accept:'application/json'},signal:AbortSignal.timeout(30000)});
    if (![429, 503].includes(response.status) || attempt === 3) break;
    const retry = Number(response.headers.get('retry-after'));
    await new Promise(resolve => setTimeout(resolve, Math.max(2000 * 2 ** attempt, Number.isFinite(retry) ? retry * 1000 : 0)));
  }
  if (!response.ok) throw new Error(`MusicBrainz HTTP ${response.status} at offset ${offset}; Retry-After: ${response.headers.get('retry-after') || 'not supplied'}`);
  const page = await response.json();
  if (!Array.isArray(page.recordings) || !Number.isInteger(page['recording-count'])) throw new Error('Unexpected MusicBrainz response');
  if (expected !== undefined && expected !== page['recording-count']) throw new Error('MusicBrainz collection changed during pagination; retry later');
  expected = page['recording-count'];
  for (const r of page.recordings) {
    if (!r.id || !r.title || seen.has(r.id)) throw new Error('Invalid or duplicate MusicBrainz recording');
    seen.add(r.id);
    recordings.push({id:r.id,title:r.title,disambiguation:r.disambiguation || undefined,lengthMs:r.length ?? undefined,video:r.video ?? false});
  }
  offset += page.recordings.length;
  console.log(`MusicBrainz: ${offset}/${expected} recordings fetched`);
  if (offset >= expected) break;
  if (!page.recordings.length) throw new Error('Incomplete MusicBrainz pagination');
  await new Promise(resolve => setTimeout(resolve, 1200));
}
const tour = await readJson('data/tour.json');
const groups = new Map();
for (const recording of recordings) {
  const key = normalize(recording.title);
  if (!key) continue;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(recording);
}
const candidates = [...groups].map(([key, versions]) => ({key, title:versions[0].title, tourMatches:tour.songs.filter(song => normalize(song.title) === key).map(song=>song.id), recordings:versions})).sort((a,b)=>a.key.localeCompare(b.key, 'en'));
const output = {schemaVersion:1,source:{provider:'MusicBrainz',artistId,url:`https://musicbrainz.org/artist/${artistId}`,fetchedAt:new Date().toISOString()},scope:'recordings directly credited to artist; candidate title groups, not a verified song catalogue',recordingCount:recordings.length,candidateCount:candidates.length,candidates};
await mkdir('data/private', {recursive:true});
const path = `data/private/.discography-${randomUUID()}.json`;
try { await writeFile(path, JSON.stringify(output,null,2)+'\n'); await rename(path,'data/private/musicbrainz-recordings.json'); }
finally { await rm(path,{force:true}); }
console.log(`Imported ${recordings.length} recordings into ${candidates.length} provisional title groups. No automatic song identity or completeness claimed.`);
