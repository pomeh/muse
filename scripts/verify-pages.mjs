import { readdir, lstat } from 'node:fs/promises';
import { join } from 'node:path';

// Only the application shell may be published until data rights are established.
const root = 'dist';
const allowedRoot = new Set(['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'assets']);
const entries = await readdir(root);
if (entries.some(name => !allowedRoot.has(name))) throw new Error('Unexpected file or directory in Pages build');
for (const name of allowedRoot) if (!entries.includes(name)) throw new Error(`Missing ${name}`);
const assets = await readdir(join(root, 'assets'));
if (!assets.length || assets.some(name => !/^index-[A-Za-z0-9_-]+\.(js|css)$/.test(name))) throw new Error('Unexpected Pages asset');
async function check(path) {
  const stat = await lstat(path);
  if (stat.isSymbolicLink() || (!stat.isFile() && !stat.isDirectory())) throw new Error(`Unexpected artifact entry: ${path}`);
  if (stat.isDirectory()) for (const name of await readdir(path)) await check(join(path, name));
}
await check(root);
console.log('Pages artifact contains only the application shell.');
