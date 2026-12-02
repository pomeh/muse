import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { classify, normalize, readJson } from '../scripts/common.mjs';
test('tour IDs are unique', async () => { const data = await readJson('data/tour.json'); assert.equal(data.songs.length, 29); assert.equal(new Set(data.songs.map(s => s.id)).size, 29); });
test('matching tolerates accents and does not choose ambiguous recordings', () => {
  assert.equal(normalize('Été!'), 'ete');
  const song = {title:'Example', album:'Album'};
  const record = {artistName:'Muse', trackName:'Example', albumName:'Album', syncedLyrics:'[00:01.00]fiction'};
  assert.equal(classify(song, [record]).status, 'candidate');
  assert.equal(classify(song, [record, record]).status, 'ambiguous');
  assert.equal(classify(song, [record, record]).anySynced, true);
  assert.equal(classify(song, [record, record]).exactAlbum, true);
  assert.equal(classify(song, [{...record, albumName:'Other'}]).status, 'ambiguous');
});
