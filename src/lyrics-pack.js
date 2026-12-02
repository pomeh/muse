export function validateLyricsPack(pack, songs, tourId) {
  if (!pack || pack.schemaVersion !== 1 || pack.tourId !== tourId || !Array.isArray(pack.lyrics) || pack.lyrics.length === 0) throw new Error('Paquet de paroles invalide.');
  const known = new Set(songs.map(song => song.id));
  const seen = new Set();
  for (const item of pack.lyrics) {
    if (!item || item.schemaVersion !== 1 || !known.has(item.songId) || seen.has(item.songId) || !['line', 'none'].includes(item.syncType) || typeof item.source !== 'string' || !item.source.trim() || !Array.isArray(item.lines) || !item.lines.some(line => typeof line?.text === 'string' && line.text.trim()) || !item.lines.every(line => line && typeof line.text === 'string' && (line.startMs === null || (Number.isSafeInteger(line.startMs) && line.startMs >= 0)))) throw new Error('Paroles invalides ou identifiants incohérents.');
    seen.add(item.songId);
  }
  return pack.lyrics;
}
