import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { importLyrics } from '../scripts/import-lyrics.mjs';
import { summarizeConcerts } from '../scripts/concerts.mjs';

test('local lyrics import requires a known song and source and does not overwrite', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'muse-import-'));
  try {
    const catalogPath = join(dir, 'catalog.json'), input = join(dir, 'fixture.lrc'), outputDir = join(dir, 'out');
    await writeFile(catalogPath, JSON.stringify({songs:[{id:'muse-example'}]}));
    await writeFile(input, '[00:01.00]Fictional words\n[00:02.00]More fiction');
    const additionalCatalogPath = join(dir, 'private-catalog.json');
    await writeFile(additionalCatalogPath, JSON.stringify({songs:[{id:'mb-recording-example'}]}));
    const args = {input, catalogPath, additionalCatalogPath, outputDir, songId:'muse-example', source:'fictional fixture', permissionNote:'test fixture'};
    await assert.rejects(importLyrics({...args, songId:'unknown'}));
    await assert.rejects(importLyrics({...args, source:''}));
    const result = await importLyrics(args);
    const data = JSON.parse(await readFile(result.path, 'utf8'));
    assert.equal(data.publicationPermission, 'unverified');
    assert.deepEqual(data.lines.map(line => line.startMs), [1000, 2000]);
    await assert.rejects(importLyrics(args), {code:'EEXIST'});
    assert.deepEqual(JSON.parse(await readFile(result.path, 'utf8')), data);
    await importLyrics({...args, songId:'mb-recording-example'});
  } finally { await rm(dir, {recursive:true, force:true}); }
});
test('setlists group by content, not JSON property order', () => {
  const c = {id:'a', tourId:'t', entries:[{songId:'s',type:'full',encore:false}]};
  const d = {id:'b', tourId:'t', entries:[{encore:false,type:'full',songId:'s'}]};
  assert.equal(summarizeConcerts([c,d]).configurations[0].occurrences, 2);
});
