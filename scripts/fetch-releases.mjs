import { mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { api, browse } from './musicbrainz.mjs';
import { readJson } from './common.mjs';
import { selectRelease, normalizeTracks } from './studio-albums.mjs';
const artist='9c9f1380-2516-4fc9-a3e6-f9f61941d090';
const tour=await readJson('data/tour.json');
let previousIssues=[];
try { previousIssues=(await readJson('data/private/release-index.json')).issues || []; }
catch(e) { if(e.code !== 'ENOENT') throw e; }
const retryIssues=process.argv.includes('--retry-issues');
const groups=await browse('release-group',{artist},'release-groups','release-group-count');
const eligible=groups.filter(g => ['Album','Single','EP'].includes(g['primary-type']) && !(g['secondary-types'] || []).some(t => ['Live','Remix','Interview','Spokenword','Audiobook','DJ-mix'].includes(t)));
await mkdir('data/private/releases',{recursive:true});
const issues=[];
for (const [index,group] of eligible.entries()) {
  const path=`data/private/releases/${group.id}.json`;
  try { const existing=await readJson(path); if (existing.releaseGroupId === group.id && Array.isArray(existing.tracks) && existing.tracks.length) {console.log(`${index+1}/${eligible.length} ${group.title}: cached`); continue;} } catch(e) { if(e.code !== 'ENOENT') throw e; }
  const previous=previousIssues.find(issue=>issue.releaseGroupId===group.id && /no suitable dated official edition/.test(issue.error));
  if(previous && !retryIssues) {issues.push(previous); console.log(`${index+1}/${eligible.length} ${group.title}: still needs review`); continue;}
  try {
    const editions=await browse('release',{'release-group':group.id,status:'official'},'releases','release-count');
    const edition=selectRelease(editions,group.title);
    const release=await api(`release/${edition.id}`,{inc:'recordings'});
    if (release.id !== edition.id) throw new Error('Unexpected release ID');
    const tracks=normalizeTracks(release,group.title,tour);
    const out={schemaVersion:1,releaseGroupId:group.id,title:group.title,primaryType:group['primary-type'],secondaryTypes:group['secondary-types'] || [],releaseId:edition.id,releaseDate:edition.date,country:edition.country || null,selection:'official, title match, non-deluxe, UK preferred, provisional',fetchedAt:new Date().toISOString(),tracks};
    const tmp=`${path}.${randomUUID()}.tmp`;
    try { await writeFile(tmp,JSON.stringify(out,null,2)+'\n'); await rename(tmp,path); } finally { await rm(tmp,{force:true}); }
    console.log(`${index+1}/${eligible.length} ${group.title}: ${tracks.length} tracks`);
  } catch(e) {
    issues.push({releaseGroupId:group.id,title:group.title,error:e.message});
    if (/MusicBrainz HTTP|fetch failed|timeout|time limit|backoff limit|Retry-After/i.test(e.message)) { console.error(`Collection stopped at ${group.title}; restart to resume: ${e.message}`); break; }
    console.error(`Needs review: ${group.title}: ${e.message}`);
  }
}
const temp=`data/private/.release-index-${randomUUID()}.json`;
try { await writeFile(temp,JSON.stringify({schemaVersion:1,checkedAt:new Date().toISOString(),artistId:artist,releaseGroups:eligible.map(g=>({id:g.id,title:g.title,primaryType:g['primary-type'],secondaryTypes:g['secondary-types'] || []})),issues},null,2)+'\n'); await rename(temp,'data/private/release-index.json'); } finally { await rm(temp,{force:true}); }
if (issues.some(x=>/MusicBrainz HTTP|fetch failed|timeout|time limit|backoff limit|Retry-After/i.test(x.error))) process.exitCode=1;
