import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { readJson, normalize } from './common.mjs';
const key = process.env.YOUTUBE_API_KEY;
if (!key) throw new Error('YOUTUBE_API_KEY is required for YouTube Data API');
const tour = await readJson('data/tour.json');
const checkedAt = new Date().toISOString();
const out = { checkedAt, source: 'https://developers.google.com/youtube/v3', status: 'incomplete', songs: [] };
async function api(resource, params) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
  for (const [k,v] of Object.entries(params)) url.searchParams.set(k, String(v));
  url.searchParams.set('key', key);
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`YouTube API ${resource}: HTTP ${res.status}`);
  return res.json();
}
try {
  // The @muse handle now belongs to another account. Use the band's verified channel ID.
  const channel = await api('channels', {part:'contentDetails', id:'UCGGhM6XCSJFQ6DTRffnKRIw'});
  const uploads = channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new Error('Official channel uploads playlist not found');
  const candidates = [];
  let pageToken;
  do {
    const page = await api('playlistItems', {part:'snippet,contentDetails',playlistId:uploads,maxResults:50,...(pageToken ? {pageToken} : {})});
    if (!Array.isArray(page.items)) throw new Error('Unexpected playlist response');
    for (const item of page.items) if (item.contentDetails?.videoId && item.snippet?.title) candidates.push({ id:item.contentDetails.videoId, title:item.snippet.title });
    pageToken = page.nextPageToken;
  } while (pageToken);
  // Match only contiguous title words. All associations still require manual review.
  const matches = new Map(tour.songs.map(song => [song.id, candidates.filter(video => (` ${normalize(video.title)} `).includes(` ${normalize(song.title)} `))]));
  const ids = [...new Set([...matches.values()].flat().map(video => video.id))];
  const details = new Map();
  for (let i = 0; i < ids.length; i += 50) {
    const page = await api('videos', {part:'status,contentDetails',id:ids.slice(i, i + 50).join(',')});
    if (!Array.isArray(page.items)) throw new Error('Unexpected video response');
    for (const item of page.items) details.set(item.id, item);
  }
  out.songs = tour.songs.map(song => ({songId:song.id, candidates:matches.get(song.id).map(video => ({youtubeId:video.id, title:video.title, embeddable:details.get(video.id)?.status?.embeddable ?? null, privacyStatus:details.get(video.id)?.status?.privacyStatus ?? null, duration:details.get(video.id)?.contentDetails?.duration ?? null, regionRestriction:details.get(video.id)?.contentDetails?.regionRestriction ?? null}))}));
  out.status = 'complete_official_channel_inventory_only';
} catch (error) {
  // Keep the last complete report on failed refresh.
  throw error;
}
{
  await mkdir('reports/private', {recursive:true});
  const tmp = `reports/private/.video-${randomUUID()}.json`;
  try {
    await writeFile(tmp, JSON.stringify(out, null, 2) + '\n');
    await rename(tmp, 'reports/private/video-coverage.json');
  } finally { await rm(tmp, {force:true}); }
}
console.log('Official-channel candidates saved to reports/private/video-coverage.json; review is required.');
