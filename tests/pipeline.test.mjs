import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { parseLrc } from '../scripts/lrc.mjs';
import { summarizeConcerts, validateConcerts } from '../scripts/concerts.mjs';
import { validateTour } from '../scripts/validation.mjs';
import { readJson } from '../scripts/common.mjs';
test('LRC retains repeated timestamps, applies offset, and rejects invalid seconds', () => {
  assert.deepEqual(parseLrc('[offset:100]\n[00:02.5][00:01.00]fiction\n[00:03.000]'), [{ text:'fiction', startMs:1100 }, { text:'fiction', startMs:2600 }, { text:'', startMs:3100 }]);
  assert.throws(() => parseLrc('[00:60.00]fiction'));
  assert.throws(() => parseLrc('[offset:-2000]\n[00:01.00]fiction'));
});
test('concerts require known songs and count full entries once per concert', () => {
  const concert = {id:'c1', tourId:'t', city:'Test', date:'2026-01-10', source:{provider:'fixture',url:'https://example.test'}, entries:[{songId:'a',type:'full',encore:false},{songId:'a',type:'snippet',encore:true}]};
  assert.deepEqual(validateConcerts([concert], new Set(['a'])), []);
  assert.equal(summarizeConcerts([concert, {...concert,id:'c2'}]).fullSongOccurrences.a, 2);
  assert.equal(summarizeConcerts([concert, {...concert,id:'c2'}]).configurations[0].occurrences, 2);
  assert.ok(validateConcerts([concert], new Set()).length);
  assert.ok(validateConcerts([{...concert,date:'2026-02-30'}], new Set(['a'])).length);
});
test('tour validation detects duplicated identifiers', async () => {
  const data = await readJson('data/tour.json');
  assert.deepEqual(validateTour(data), []);
  data.songs[1].id = data.songs[0].id;
  assert.ok(validateTour(data).length);
});
