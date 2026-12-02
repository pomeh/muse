import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { api, browse } from './musicbrainz.mjs';
import { readJson } from './common.mjs';
import { normalizeTracks } from './studio-albums.mjs';
const index = await readJson('data/private/release-index.json');
const tour = await readJson('data/tour.json');
if (!Array.isArray(index.releaseGroups)) throw new Error('Invalid release index');
await mkdir('data/private/variants', {recursive:true});
const issues=[];
for (const group of index.releaseGroups.filter(g=>['Single','EP'].includes(g.primaryType))) {
  let releases;
  try { releases = await browse('release',{'release-group':group.id,status:'official'},'releases','release-count'); }
  catch (error) { console.error(`Collection stopped at ${group.title}: ${error.message}`); process.exitCode=1; break; }
  for (const edition of releases) {
    const path=`data/private/variants/${edition.id}.json`;
    try {const existing=await readJson(path);if (existing.releaseId===edition.id && existing.tracks?.length) continue;} catch(e) {if(e.code!=='ENOENT')throw e;}
    let full;
    try { full=await api(`release/${edition.id}`,{inc:'recordings'}); }
    catch (error) {console.error(`Collection stopped at ${group.title}: ${error.message}`);process.exitCode=1;break;}
    try {
      if(full.id!==edition.id)throw new Error('Unexpected release ID');
      const tracks=normalizeTracks(full,group.title,tour);
      const out={schemaVersion:1,releaseGroupId:group.id,releaseId:edition.id,title:group.title,editionTitle:edition.title,releaseDate:edition.date || null,country:edition.country || null,status:edition.status,scope:'alternate single or EP edition; review required',fetchedAt:new Date().toISOString(),tracks};
      const tmp=`${path}.${randomUUID()}.tmp`;
      try {await writeFile(tmp,JSON.stringify(out,null,2)+'\n');await rename(tmp,path);} finally {await rm(tmp,{force:true});}
      console.log(`${group.title}: ${tracks.length} tracks, alternate edition saved`);
    } catch (error) {issues.push({releaseId:edition.id,groupId:group.id,error:error.message});console.error(`Needs review: ${group.title}: ${error.message}`);}
  }
  if(process.exitCode)break;
}
const tmp=`data/private/.variant-issues-${randomUUID()}.json`;
try {await writeFile(tmp,JSON.stringify({checkedAt:new Date().toISOString(),issues},null,2)+'\n');await rename(tmp,'data/private/variant-issues.json');}finally{await rm(tmp,{force:true});}
