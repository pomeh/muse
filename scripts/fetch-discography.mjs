import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { readJson } from './common.mjs';
import { selectGroups, selectRelease, normalizeTracks } from './studio-albums.mjs';
const artistId = '9c9f1380-2516-4fc9-a3e6-f9f61941d090';
const client = process.env.LRCLIB_CLIENT;
if (!client || !/[(@]/.test(client)) throw new Error('Set LRCLIB_CLIENT to an application name/version and real contact URL or email');
let lastRequest = 0;
async function api(resource, params = {}) {
  const url = new URL(`https://musicbrainz.org/ws/2/${resource}`);
  for (const [k,v] of Object.entries({...params,fmt:'json'})) url.searchParams.set(k, String(v));
  let error;
  for (let attempt=0; attempt<4; attempt++) {
    await new Promise(resolve => setTimeout(resolve, Math.max(0,1200-(Date.now()-lastRequest))));
    lastRequest = Date.now();
    try {
      const response = await fetch(url, {headers:{'User-Agent':client,Accept:'application/json'},signal:AbortSignal.timeout(30000)});
      if (response.ok) return await response.json();
      error = new Error(`MusicBrainz HTTP ${response.status}: ${url.pathname}${url.search}`);
      if (![429,503].includes(response.status)) throw error;
      const retry = Number(response.headers.get('retry-after'));
      await new Promise(resolve => setTimeout(resolve, Math.max(2000*2**attempt,Number.isFinite(retry)?retry*1000:0)));
    } catch (e) {
      if (e === error && !/HTTP (429|503)/.test(e.message)) throw e;
      error = e;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 2000*2**attempt));
    }
  }
  throw error;
}
async function browse(resource, params, listKey, countKey) {
  const result = []; let count;
  do {
    const page = await api(resource,{...params,limit:100,offset:result.length});
    if (!Array.isArray(page[listKey]) || !Number.isInteger(page[countKey]) || (count !== undefined && count !== page[countKey])) throw new Error(`Invalid or changing ${resource} response`);
    count = page[countKey];
    if (!page[listKey].length && result.length < count) throw new Error(`Incomplete ${resource} pagination`);
    result.push(...page[listKey]);
  } while (result.length < count);
  if (result.length !== count) throw new Error(`Invalid ${resource} count`);
  return result;
}
const tour = await readJson('data/tour.json');
const albumNames = [...new Set(tour.songs.map(song=>song.album))];
const groups = await browse('release-group',{artist:artistId,type:'album'},'release-groups','release-group-count');
const selected = selectGroups(groups, albumNames);
const albums = [];
for (const group of selected) {
  const releases = await browse('release',{ 'release-group':group.id,status:'official'},'releases','release-count');
  const edition = selectRelease(releases,group.title);
  const full = await api(`release/${edition.id}`,{inc:'recordings'});
  if (full.id !== edition.id) throw new Error(`Incorrect release for ${group.title}`);
  const tracks = normalizeTracks(full,group.title,tour);
  albums.push({title:group.title,releaseGroupId:group.id,releaseId:edition.id,releaseDate:edition.date,selection:'earliest dated official matching title; provisional',tracks});
  console.log(`${group.title}: ${tracks.length} tracks`);
}
const output = {schemaVersion:1,source:{provider:'MusicBrainz',artistId,url:`https://musicbrainz.org/artist/${artistId}`,fetchedAt:new Date().toISOString()},scope:'studio albums listed in tour catalog; editions provisional; no singles or B-sides',albums};
await mkdir('data/private', {recursive:true});
const tmp = `data/private/.studio-${randomUUID()}.json`;
try { await writeFile(tmp, JSON.stringify(output,null,2)+'\n'); await rename(tmp,'data/private/studio-albums.json'); }
finally { await rm(tmp,{force:true}); }
console.log(`Imported ${albums.length} provisional studio albums into data/private/studio-albums.json`);
