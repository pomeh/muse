import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
const run = promisify(execFile);
test('publishing validates first and preserves the previous manifest on failure', async () => {
  const root = await mkdtemp(join(tmpdir(), 'muse-data-test-'));
  try {
    await mkdir(join(root, 'data'));
    const source = JSON.parse(await readFile('data/tour.json', 'utf8'));
    await writeFile(join(root, 'data/tour.json'), JSON.stringify(source));
    const script = resolve('scripts/build-data.mjs');
    await run(process.execPath, [script], { cwd: root });
    const manifestPath = join(root, 'public/data/manifest.json');
    const before = await readFile(manifestPath);
    const manifest = JSON.parse(before);
    const catalog = await readFile(join(root, 'public/data', manifest.catalog.url));
    assert.equal(catalog.length, manifest.catalog.sizeBytes);
    assert.equal(createHash('sha256').update(catalog).digest('hex'), manifest.catalog.sha256);
    await run(process.execPath, [script], { cwd: root });
    assert.deepEqual(await readFile(manifestPath), before);
    source.songs[0].id = source.songs[1].id;
    await writeFile(join(root, 'data/tour.json'), JSON.stringify(source));
    await assert.rejects(run(process.execPath, [script], { cwd: root }));
    assert.deepEqual(await readFile(manifestPath), before);
  } finally { await rm(root, { recursive: true, force: true }); }
});
