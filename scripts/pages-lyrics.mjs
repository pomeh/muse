import { gunzipSync } from 'node:zlib';
import { readFile, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLyricsPack } from '../src/lyrics-pack.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const encoded = process.env.LYRICS_PACK_GZIP_BASE64 || '';
if (!encoded || encoded.length > 49152 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded) || encoded.length % 4 !== 0) throw new Error('Missing or invalid temporary lyrics secret');
let bytes;
try { bytes = gunzipSync(Buffer.from(encoded, 'base64'), { maxOutputLength: 2 * 1024 * 1024 }); }
catch { throw new Error('Invalid compressed lyrics pack'); }
const tour = JSON.parse(await readFile(join(root, 'data/tour.json'), 'utf8'));
let pack;
try { pack = JSON.parse(bytes.toString('utf8')); validateLyricsPack(pack, tour.songs, tour.tourId); }
catch { throw new Error('Invalid lyrics pack; no file was published'); }
if (pack.lyrics.length !== tour.songs.length) throw new Error('Temporary pack must cover the complete tour');
const output = process.env.PAGES_OUTPUT || '/output';
await readFile(join(output, 'index.html'));
const data = join(output, 'data');
await mkdir(data, { recursive: true });
const temp = join(data, `.lyrics-${randomUUID()}.tmp`);
try { await writeFile(temp, bytes, { mode: 0o644 }); await rename(temp, join(data, 'lyrics-tour.json')); }
finally { await rm(temp, { force: true }); }
console.log(`Prepared temporary lyrics for ${pack.lyrics.length} tour songs.`);
