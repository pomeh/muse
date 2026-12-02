import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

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
