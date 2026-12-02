import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';

const run = promisify(execFile);
const script = resolve('scripts/verify-pages.mjs');
test('Pages verification rejects data and unexpected assets', async () => {
  const root = await mkdtemp(join(tmpdir(), 'muse-pages-'));
  try {
    await mkdir(join(root, 'dist/assets'), { recursive: true });
    for (const name of ['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'assets/index-abc.js']) await writeFile(join(root, 'dist', name), 'fixture');
    await run(process.execPath, [script], { cwd: root });
    await mkdir(join(root, 'dist/data'));
    await assert.rejects(run(process.execPath, [script], { cwd: root }));
    await rm(join(root, 'dist/data'), { recursive: true });
    await writeFile(join(root, 'dist/assets/private.json'), 'fixture');
    await assert.rejects(run(process.execPath, [script], { cwd: root }));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('temporary lyrics must be valid and complete before replacing a pack', async () => {
  const root = await mkdtemp(join(tmpdir(), 'muse-pages-lyrics-'));
  const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
  const pack = { schemaVersion: 1, tourId: tour.tourId, lyrics: tour.songs.map(song => ({ schemaVersion: 1, songId: song.id, syncType: 'line', source: 'fixture', lines: [{ startMs: 0, text: 'Imaginary line' }] })) };
  const encode = value => gzipSync(Buffer.from(JSON.stringify(value))).toString('base64');
  const script = resolve('scripts/pages-lyrics.mjs');
  try {
    await mkdir(join(root, 'data'));
    await writeFile(join(root, 'index.html'), 'fixture');
    const target = join(root, 'data/lyrics-tour.json');
    await writeFile(target, 'previous pack');
    await assert.rejects(run(process.execPath, [script], { env: { ...process.env, PAGES_OUTPUT: root, LYRICS_PACK_GZIP_BASE64: encode({ ...pack, lyrics: pack.lyrics.slice(1) }) } }));
    assert.equal(await readFile(target, 'utf8'), 'previous pack');
    await run(process.execPath, [script], { env: { ...process.env, PAGES_OUTPUT: root, LYRICS_PACK_GZIP_BASE64: encode(pack) } });
    assert.deepEqual(JSON.parse(await readFile(target, 'utf8')), pack);
  } finally { await rm(root, { recursive: true, force: true }); }
});
