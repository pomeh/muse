import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { activeLine, normalizeSearch, readSession, readSettings } from '../src/reader.js';
test('reader tracks timestamped lines, including gaps and repeated timestamps', () => {
 const lines = [{startMs:1000}, {startMs:5000}, {startMs:5000}];
 assert.equal(activeLine(lines, 999), -1);
 assert.equal(activeLine(lines, 4000), 0);
 assert.equal(activeLine(lines, 5000), 2);
});
test('preferences and restored session reject malformed values', () => {
 assert.deepEqual(readSettings({speed:9, fontSize:0, autoplay:'yes'}), {speed:2, fontSize:14, autoplay:false, wakeLock:true});
 assert.equal(readSession({songId:'unknown', time:100}, [{id:'known'}]), null);
 assert.deepEqual(readSession({songId:'known', time:-20}, [{id:'known'}]), {songId:'known', time:0});
 assert.equal(normalizeSearch('ÉURASIA'), 'eurasia');
});
