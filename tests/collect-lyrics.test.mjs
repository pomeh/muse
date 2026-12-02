import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectSong, catalogQueries } from '../scripts/collect-lyrics.mjs';

const song = { id: 'muse-example', title: 'Example', album: 'Example Album' };
const record = { id: 123, artistName: 'Muse', trackName: 'Example', albumName: 'Example Album', duration: 123, instrumental: false, plainLyrics: 'Fictional words', syncedLyrics: '[00:01.00]Fictional words' };
const response = records => ({ ok: true, json: async () => records });

test('private collection keeps all exact candidates and never overwrites', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'muse-lrclib-'));
  try {
    const args = { outputDir: dir, client: 'test (test@example.org)', fetcher: async () => response([record, {...record, id:124, albumName:'Live'}, {...record, id:125, artistName:'Other'}]) };
    assert.equal(await collectSong(song, args), 'review_required');
    const path = join(dir, `${song.id}.json`), original = await readFile(path, 'utf8');
    const saved = JSON.parse(original);
    assert.equal(saved.candidates.length, 2);
    assert.deepEqual(saved.candidates.map(c => c.exactAlbum), [true, false]);
    assert.equal(saved.versionVerified, false);
    assert.equal(saved.publicationPermission, 'unverified');
    assert.equal(await collectSong(song, {...args, fetcher: () => { throw Error('should not fetch'); }}), 'existing');
    assert.equal(await readFile(path, 'utf8'), original);
  } finally { await rm(dir, {recursive:true, force:true}); }
});

test('catalog searches each normalized non-live title once without treating recordings as identical', () => {
  const tour = [{id:'tour', title:'Example'}];
  const catalog = [{id:'a', title:'Example'}, {id:'b', title:'Other'}, {id:'c', title:'Other'}, {id:'d', title:'Other (live)'}, {id:'e', title:'Third'}, {id:'f', title:'Live Forever'}];
  assert.deepEqual(catalogQueries(tour, catalog).map(s => s.id), ['b', 'e', 'f']);
});

test('catalog entry without an album can be collected', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'muse-lrclib-'));
  try {
    assert.equal(await collectSong({id:'muse-example', title:'Example'}, {outputDir:dir, client:'test', fetcher:async () => response([record])}), 'review_required');
    assert.equal(JSON.parse(await readFile(join(dir,'muse-example.json'), 'utf8')).candidates[0].exactAlbum, false);
  } finally { await rm(dir, {recursive:true, force:true}); }
});

test('empty result is recorded, failures remain retryable and IDs cannot escape the directory', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'muse-lrclib-'));
  try {
    const args = {outputDir: dir, client: 'test', fetcher: async () => response([])};
    assert.equal(await collectSong(song, args), 'no_exact_match');
    await assert.rejects(collectSong({...song, id:'../escape'}, args));
    await assert.rejects(collectSong({...song, id:'error'}, {...args, fetcher: async () => ({ok:false, status:429, headers:new Headers()})}), /429/);
    assert.equal(await collectSong({...song, id:'error'}, args), 'no_exact_match');
  } finally { await rm(dir, {recursive:true, force:true}); }
});

test('selection preserves provenance and refuses to replace an existing import', async () => {
  const { selectCandidate } = await import('../scripts/select-lrclib.mjs');
  const dir = await mkdtemp(join(tmpdir(), 'muse-select-'));
  try {
    const args = {outputDir: dir, client:'test', fetcher:async () => response([record])};
    await collectSong(song, args);
    const path = await selectCandidate({songId:song.id, candidateId:123, inputDir:dir, outputDir:dir + '/out'});
    const saved = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(saved.source, 'https://lrclib.net/api/get/123');
    assert.equal(saved.versionVerified, false);
    assert.equal(saved.lines[0].startMs, 1000);
    await assert.rejects(selectCandidate({songId:song.id, candidateId:123, inputDir:dir, outputDir:dir + '/out'}), {code:'EEXIST'});
  } finally { await rm(dir, {recursive:true, force:true}); }
});
