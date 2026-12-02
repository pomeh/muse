import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run=promisify(execFile);
test('catalog keeps tour identity and distinct recordings with the same title',async()=>{
  const root=await mkdtemp(join(tmpdir(),'muse-catalog-'));
  try {
    await mkdir(join(root,'data/private/releases'),{recursive:true});
    const save=(path,value)=>writeFile(join(root,path),JSON.stringify(value));
    await save('data/tour.json',{songs:[{id:'muse-one',title:'One',album:'Example'}]});
    const track={songId:'muse-one',title:'One',disc:1,position:1,recordingId:'r1',tourMatch:true};
    await save('data/private/studio-albums.json',{albums:[{title:'Example',releaseId:'album',releaseGroupId:'g1',tracks:[track]}]});
    await save('data/private/releases/11111111-1111-1111-1111-111111111111.json',{title:'Single',releaseId:'single',releaseGroupId:'g2',tracks:[{...track,tourMatch:false},{...track,position:2,recordingId:'r2',tourMatch:false}]});
    await run(process.execPath,[resolve('scripts/build-private-catalog.mjs')],{cwd:root});
    const result=JSON.parse(await readFile(join(root,'data/private/catalog.json'),'utf8'));
    assert.equal(result.songs.length,2);
    assert.equal(result.songs.find(s=>s.id==='muse-one').appearances.length,2);
    assert.equal(result.ambiguousTitles.length,1);
    assert.equal(result.status,'provisional-incomplete');
  } finally {await rm(root,{recursive:true,force:true});}
});
