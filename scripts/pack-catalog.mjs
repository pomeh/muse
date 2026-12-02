import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { prepareCatalog, validateCatalog } from '../src/catalog.js';

const tour = JSON.parse(await readFile('data/tour.json', 'utf8'));
const catalog = JSON.parse(await readFile('data/private/catalog.json', 'utf8'));
const pack = prepareCatalog(catalog, tour.songs);
validateCatalog(pack, tour.songs);
await mkdir('public/data', { recursive: true });
const temporary = `public/data/.catalog-${randomUUID()}.tmp`;
try {
  await writeFile(temporary, JSON.stringify(pack) + '\n', { mode: 0o600 });
  await rename(temporary, 'public/data/catalog-private.json');
} finally { await rm(temporary, { force: true }); }
console.log(`Prepared ${pack.songs.length} provisional candidate recordings for local use.`);
