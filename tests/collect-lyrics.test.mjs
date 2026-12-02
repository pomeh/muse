import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectSong } from '../scripts/collect-lyrics.mjs';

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
