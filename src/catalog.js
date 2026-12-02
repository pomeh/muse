export function prepareCatalog(catalog, tourSongs) {
  if (catalog?.schemaVersion !== 1 || catalog.status !== 'provisional-incomplete' || !Array.isArray(catalog.songs)) throw new Error('Catalogue invalide');
  const tourIds = new Set(tourSongs.map(song => song.id));
  const seen = new Set();
  const songs = catalog.songs.map(song => {
    if (!song || typeof song.id !== 'string' || !song.id.trim() || seen.has(song.id) || typeof song.title !== 'string' || !song.title.trim() || song.artist !== 'Muse' || !Array.isArray(song.appearances) || !Array.isArray(song.sources)) throw new Error('Entrée de catalogue invalide');
    seen.add(song.id);
    const releases = [...new Set(song.appearances.map(item => item?.title).filter(title => typeof title === 'string' && title.trim()))];
    const sources = song.sources.filter(source => source?.provider === 'MusicBrainz' && /^https:\/\/musicbrainz\.org\/recording\/[0-9a-f-]{36}$/.test(source.url || '')).map(source => source.url);
    if (!tourIds.has(song.id) && !sources.length) throw new Error('Source manquante');
    return { id: song.id, title: song.title, artist: song.artist, releases, sources };
  });
  return { schemaVersion: 1, status: 'provisional-incomplete', songs: songs.filter(song => !tourIds.has(song.id)) };
}

export function validateCatalog(pack, tourSongs) {
  if (pack?.schemaVersion !== 1 || pack.status !== 'provisional-incomplete' || !Array.isArray(pack.songs) || !pack.songs.length) throw new Error('Catalogue invalide');
  const seen = new Set(tourSongs.map(song => song.id));
  for (const song of pack.songs) {
    if (!song || typeof song.id !== 'string' || !song.id.trim() || seen.has(song.id) || typeof song.title !== 'string' || !song.title.trim() || song.artist !== 'Muse' || !Array.isArray(song.releases) || !song.releases.every(title => typeof title === 'string' && title.trim()) || !Array.isArray(song.sources) || !song.sources.length || !song.sources.every(url => typeof url === 'string' && /^https:\/\/musicbrainz\.org\/recording\/[0-9a-f-]{36}$/.test(url))) throw new Error('Entrée de catalogue invalide');
    seen.add(song.id);
  }
  return pack.songs;
}

export function searchSongs(songs, query) {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const needle = normalize(query.trim());
  return songs.filter(song => normalize([song.title, song.artist || 'Muse', song.album || '', ...(song.releases || [])].join(' ')).includes(needle));
}
