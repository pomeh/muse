import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { parseLrc } from './lrc.mjs';
import { knownSongs } from './known-songs.mjs';

// Files are local-only; claiming permission never authorizes publication.
export async function importLyrics({ input, songId, source, permissionNote, catalogPath = 'data/tour.json', additionalCatalogPath = 'data/private/catalog.json', outputDir = 'data/private/lyrics' }) {
  const songs = await knownSongs(catalogPath, additionalCatalogPath);
  if (!songs.some(song => song.id === songId)) throw new Error('Unknown song ID');
  if (typeof source !== 'string' || !source.trim() || typeof permissionNote !== 'string' || !permissionNote.trim()) throw new Error('Source and permission note are required');
  const extension = extname(input).toLowerCase();
  if (!['.lrc', '.txt'].includes(extension)) throw new Error('Only TXT or LRC files are supported');
  const content = await readFile(input, 'utf8');
  const lines = extension === '.lrc' ? parseLrc(content) : content.replace(/^\uFEFF/, '').split(/\r?\n/).map(text => ({text, startMs:null}));
  if (!lines.some(line => line.text.trim())) throw new Error('Lyrics contain no text');
  const result = { schemaVersion:1, songId, syncType:extension === '.lrc' ? 'line' : 'none', source:source.trim(), permissionNote:permissionNote.trim(), publicationPermission:'unverified', importedAt:new Date().toISOString(), lines };
  await mkdir(outputDir, { recursive:true });
  // Exclusive creation preserves any existing import, even under concurrent runs.
  const path = join(outputDir, `${songId}.json`);
  await writeFile(path, JSON.stringify(result, null, 2) + '\n', { flag:'wx', mode:0o600 });
  return { path, input:basename(input), lines:lines.length };
}
