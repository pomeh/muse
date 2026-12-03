import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, readFile, writeFile, rm, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
test('Pages accepts only the complete validated tour pack and expected assets', async () => {
  const root = await mkdtemp(join(tmpdir(), 'muse-pages-'));
  const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
  const pack = { schemaVersion: 1, tourId: tour.tourId, lyrics: tour.songs.map(song => ({ schemaVersion: 1, songId: song.id, syncType: 'line', source: 'fixture', lines: [{ startMs: 0, text: 'Imaginary line' }] })) };
  const script = resolve('scripts/verify-pages.mjs');
  try {
    await mkdir(join(root, 'dist/assets'), { recursive: true });
    await mkdir(join(root, 'dist/data'));
    await mkdir(join(root, 'dist/tifo'));
    await mkdir(join(root, 'data'));
    await writeFile(join(root, 'data/tour.json'), JSON.stringify(tour));
    for (const name of ['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'assets/index-abc.js', 'tifo/index.html']) await writeFile(join(root, 'dist', name), 'fixture');
    const target = join(root, 'dist/data/lyrics-tour.json');
    await writeFile(target, JSON.stringify(pack));
    await writeFile(join(root, 'dist/data/catalog-lyrics.json'), await readFile('tests/browser/fixtures/catalog-lyrics.json'));
    await run(process.execPath, [script], { cwd: root });
    await unlink(join(root, 'dist/data/catalog-lyrics.json'));
    await assert.rejects(run(process.execPath, [script], { cwd: root }));
    await writeFile(join(root, 'dist/data/catalog-lyrics.json'), await readFile('tests/browser/fixtures/catalog-lyrics.json'));
    await writeFile(target, JSON.stringify({ ...pack, lyrics: pack.lyrics.slice(1) }));
    await assert.rejects(run(process.execPath, [script], { cwd: root }));
    await writeFile(target, JSON.stringify(pack));
    await writeFile(join(root, 'dist/data/unexpected.json'), '{}');
    await assert.rejects(run(process.execPath, [script], { cwd: root }));
  } finally { await rm(root, { recursive: true, force: true }); }
});
