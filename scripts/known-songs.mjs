import { readJson } from './common.mjs';
// Tour entries remain authoritative; provisional imported entries add valid IDs.
export async function knownSongs(tourPath='data/tour.json', catalogPath='data/private/catalog.json') {
  const tour=await readJson(tourPath);
  const songs=new Map(tour.songs.map(song=>[song.id,song]));
  try {
    const catalog=await readJson(catalogPath);
    if (!Array.isArray(catalog.songs)) throw new Error('Invalid private catalog');
    for (const song of catalog.songs) if (song?.id && !songs.has(song.id)) songs.set(song.id,song);
  } catch(e) { if(e.code !== 'ENOENT') throw e; }
  return [...songs.values()];
}
