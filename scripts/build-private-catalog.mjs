import { readdir, readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { normalize, readJson } from './common.mjs';
const tour=await readJson('data/tour.json');
const albums=await readJson('data/private/studio-albums.json');
const files=(await readdir('data/private/releases')).filter(f=>/^[0-9a-f-]{36}\.json$/.test(f)).sort();
const releases=[];
for (const file of files) releases.push(JSON.parse(await readFile(`data/private/releases/${file}`,'utf8')));
let variants=[];
try { variants=(await readdir('data/private/variants')).filter(f=>/^[0-9a-f-]{36}\.json$/.test(f)).sort(); }
catch(e) {if(e.code!=='ENOENT') throw e;}
const alternateReleases=[];
for (const file of variants) alternateReleases.push(JSON.parse(await readFile(`data/private/variants/${file}`,'utf8')));
const recordingToTour=new Map();
for(const album of albums.albums) for(const track of album.tracks) if(track.tourMatch) recordingToTour.set(track.recordingId,track.songId);
const songs=new Map(tour.songs.map(song=>[song.id,{...song,artist:'Muse',sources:[{provider:'PROJECT_SPEC.md',status:'provisional'}],recordingIds:[],appearances:[]} ]));
function add(release) {
  for(const track of release.tracks) {
    const id=recordingToTour.get(track.recordingId) || (track.tourMatch ? track.songId : `mb-recording-${track.recordingId}`);
    if(!songs.has(id)) songs.set(id,{id,title:track.title,artist:'Muse',sources:[],recordingIds:[],appearances:[]});
    const song=songs.get(id);
    if(!song.recordingIds.includes(track.recordingId)) song.recordingIds.push(track.recordingId);
    if(!song.appearances.some(a=>a.releaseId===release.releaseId && a.disc===track.disc && a.position===track.position)) song.appearances.push({releaseId:release.releaseId,releaseGroupId:release.releaseGroupId,title:release.title,disc:track.disc,position:track.position,recordingId:track.recordingId});
    if(!song.sources.some(s=>s.url===`https://musicbrainz.org/recording/${track.recordingId}`)) song.sources.push({provider:'MusicBrainz',url:`https://musicbrainz.org/recording/${track.recordingId}`});
  }
}
for(const album of albums.albums) add(album);
for(const release of releases) add(release);
for(const release of alternateReleases) add(release);
const nameGroups=new Map();
for(const song of songs.values()) {const key=normalize(song.title); if(!nameGroups.has(key))nameGroups.set(key,[]); nameGroups.get(key).push(song.id);}
const ambiguities=[...nameGroups].filter(([,ids])=>ids.length>1).map(([titleKey,ids])=>({titleKey,ids}));
let index=null;
try {index=await readJson('data/private/release-index.json');} catch(e) {if(e.code!=='ENOENT')throw e;}
const output={schemaVersion:1,generatedAt:new Date().toISOString(),status:'provisional-incomplete',scope:'studio albums and collected release groups and variants; recordings not automatically merged by title',releaseGroupsCollected:releases.length,releaseGroupsExpected:index?.releaseGroups.length ?? null,alternateEditionsCollected:alternateReleases.length,songs:[...songs.values()],ambiguousTitles:ambiguities};
await mkdir('data/private',{recursive:true});
const tmp=`data/private/.catalog-${randomUUID()}.json`;
try {await writeFile(tmp,JSON.stringify(output,null,2)+'\n'); await rename(tmp,'data/private/catalog.json');}finally{await rm(tmp,{force:true});}
console.log(`Private catalog: ${songs.size} candidate records, ${releases.length} release groups, ${ambiguities.length} ambiguous titles; not a verified count of unique songs.`);
