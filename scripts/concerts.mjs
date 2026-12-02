const entryTypes = new Set(['full', 'snippet', 'intro', 'instrumental']);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
export function validateConcerts(concerts, songIds) {
  const errors = [], ids = new Set();
  if (!Array.isArray(concerts)) return ['concerts must be an array'];
  for (const [index, concert] of concerts.entries()) {
    const label = `concerts[${index}]`;
    if (!concert || typeof concert !== 'object') { errors.push(`${label}: invalid concert`); continue; }
    if (!nonempty(concert.id) || ids.has(concert.id)) errors.push(`${label}: missing or duplicate id`);
    ids.add(concert.id);
    if (!nonempty(concert.tourId) || !nonempty(concert.city) || !/^\d{4}-\d{2}-\d{2}$/.test(concert.date || '') || Number.isNaN(Date.parse(`${concert.date}T00:00:00Z`)) || new Date(`${concert.date}T00:00:00Z`).toISOString().slice(0, 10) !== concert.date) errors.push(`${label}: invalid tour, city or date`);
    if (!nonempty(concert.source?.provider) || !/^https?:\/\//.test(concert.source?.url || '')) errors.push(`${label}: missing source`);
    if (!Array.isArray(concert.entries) || !concert.entries.length) { errors.push(`${label}: ordered entries required`); continue; }
    for (const [i, entry] of concert.entries.entries()) {
      if (!entry || !songIds.has(entry.songId) || !entryTypes.has(entry.type) || typeof entry.encore !== 'boolean') errors.push(`${label}.entries[${i}]: invalid reference, type or encore`);
    }
  }
  return errors;
}
export function summarizeConcerts(concerts) {
  const groups = new Map(), songs = new Map();
  for (const concert of concerts) {
    const key = JSON.stringify([concert.tourId, concert.entries.map(({songId, type, encore}) => [songId, type, encore])]);
    if (!groups.has(key)) groups.set(key, { tourId: concert.tourId, entries: concert.entries, concertIds: [] });
    groups.get(key).concertIds.push(concert.id);
    for (const id of new Set(concert.entries.filter(entry => entry.type === 'full').map(entry => entry.songId))) songs.set(id, (songs.get(id) || 0) + 1);
  }
  return { configurations: [...groups.values()].map(group => ({ ...group, concertIds: group.concertIds.sort(), occurrences: group.concertIds.length })), fullSongOccurrences: Object.fromEntries([...songs].sort(([a], [b]) => a.localeCompare(b))) };
}
