import { readdir, lstat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { validateLyricsPack } from '../src/lyrics-pack.js';

const root = 'dist';
const allowedRoot = new Set(['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'assets', 'data', 'tifo']);
const entries = await readdir(root);
if (entries.some(name => !allowedRoot.has(name))) throw new Error('Unexpected file or directory in Pages build');
for (const name of allowedRoot) if (!entries.includes(name)) throw new Error(`Missing ${name}`);
const assets = await readdir(join(root, 'assets'));
if (!assets.length || assets.some(name => !/^(index|tifo|modulepreload-polyfill)-[A-Za-z0-9_-]+\.(js|css)$/.test(name))) throw new Error('Unexpected Pages asset');
const tifo = await readdir(join(root, 'tifo'));
if (tifo.length !== 1 || tifo[0] !== 'index.html') throw new Error('Unexpected TIFO artifact');
const data = await readdir(join(root, 'data'));
if (data.length !== 1 || data[0] !== 'lyrics-tour.json') throw new Error('Unexpected Pages data');
const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
const pack = JSON.parse(await readFile(join(root, 'data/lyrics-tour.json'), 'utf8'));
validateLyricsPack(pack, tour.songs, tour.tourId);
if (pack.lyrics.length !== tour.songs.length) throw new Error('Lyrics pack must cover the complete tour');
async function check(path) {
  const stat = await lstat(path);
  if (stat.isSymbolicLink() || (!stat.isFile() && !stat.isDirectory())) throw new Error(`Unexpected artifact entry: ${path}`);
  if (stat.isDirectory()) for (const name of await readdir(path)) await check(join(path, name));
}
await check(root);
console.log('Pages artifact and tour lyrics validated.');
