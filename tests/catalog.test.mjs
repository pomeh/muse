import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { prepareCatalog, searchSongs, validateCatalog } from '../src/catalog.js';
import { readFile } from 'node:fs/promises';

const tour = [{ id: 'tour', title: 'Tour', album: 'Album' }];
const candidate = { id: 'candidate', title: 'Étoile', artist: 'Muse', appearances: [{ title: 'Sortie' }], sources: [{ provider: 'MusicBrainz', url: 'https://musicbrainz.org/recording/01234567-89ab-cdef-0123-456789abcdef' }], secret: 'must not be copied' };
test('prepares metadata only, preserves separate recordings and validates before use', () => {
  const second = { ...candidate, id: 'candidate-2' };
  const pack = prepareCatalog({ schemaVersion: 1, status: 'provisional-incomplete', songs: [candidate, second] }, tour);
  assert.equal(pack.songs.length, 2);
  assert.equal(pack.songs[0].secret, undefined);
  assert.deepEqual(validateCatalog(pack, tour), pack.songs);
  assert.throws(() => validateCatalog({ ...pack, songs: [pack.songs[0], pack.songs[0]] }, tour));
  assert.throws(() => validateCatalog({ ...pack, songs: [{ ...pack.songs[0], sources: [] }] }, tour));
  assert.throws(() => prepareCatalog({ schemaVersion: 1, status: 'provisional-incomplete', songs: [{ ...candidate, sources: [] }] }, tour));
});
test('search finds titles and releases without accents, with tour results first', () => {
  const songs = [tour[0], { ...candidate, releases: ['Sortie spéciale'] }];
  assert.deepEqual(searchSongs(songs, 'etoile').map(song => song.id), ['candidate']);
  assert.deepEqual(searchSongs(songs, 'speciale').map(song => song.id), ['candidate']);
  assert.deepEqual(searchSongs(songs, 'muse').map(song => song.id), ['tour', 'candidate']);
});
test('published catalog contains The Void and finds it case-insensitively', async () => {
  const pack = JSON.parse(await readFile('public/data/catalog-lyrics.json', 'utf8'));
  assert.ok(searchSongs(pack.catalog.songs, 'the void').some(song => song.title === 'The Void'));
});
