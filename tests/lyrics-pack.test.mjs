import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { validateLyricsPack } from '../src/lyrics-pack.js';
const run = promisify(execFile);
const songs = [{ id: 'song-a' }];
const item = { schemaVersion: 1, songId: 'song-a', syncType: 'line', source: 'fixture', lines: [{ text: 'Imaginary line', startMs: 100 }] };
const pack = { schemaVersion: 1, tourId: 'tour', lyrics: [item] };
test('validates identity, duplicates and timings before replacing downloaded lyrics', () => {
  assert.deepEqual(validateLyricsPack(pack, songs, 'tour'), [item]);
  assert.throws(() => validateLyricsPack({ ...pack, lyrics: [item, item] }, songs, 'tour'));
  assert.throws(() => validateLyricsPack({ ...pack, lyrics: [{ ...item, lines: [{ text: 'x', startMs: -1 }] }] }, songs, 'tour'));
  assert.throws(() => validateLyricsPack(pack, songs, 'other'));
});
test('failed generation preserves the previous static pack', async () => {
  const root = await mkdtemp(join(tmpdir(), 'muse-pack-'));
  try {
    await mkdir(join(root, 'data/private/lyrics'), { recursive: true });
    await mkdir(join(root, 'public/data'), { recursive: true });
    const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
    await writeFile(join(root, 'data/tour.json'), JSON.stringify(tour));
    const output = join(root, 'public/data/lyrics-tour.json');
    await writeFile(output, 'previous release');
    await assert.rejects(run(process.execPath, [resolve('scripts/build-lyrics-pack.mjs')], { cwd: root }));
    assert.equal(await readFile(output, 'utf8'), 'previous release');
  } finally { await rm(root, { recursive: true, force: true }); }
});
