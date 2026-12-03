export const defaultSettings = { speed: 1, fontSize: 18, autoplay: false, wakeLock: true };
export function readSettings(value) {
  const s = value && typeof value === 'object' ? value : {};
  return {
    speed: Number.isFinite(s.speed) ? Math.min(2, Math.max(0.5, s.speed)) : 1,
    fontSize: Number.isFinite(s.fontSize) ? Math.min(32, Math.max(14, s.fontSize)) : 18,
    autoplay: typeof s.autoplay === 'boolean' ? s.autoplay : false,
    wakeLock: typeof s.wakeLock === 'boolean' ? s.wakeLock : true,
  };
}
export function activeLine(lines, time) {
  let active = -1;
  lines.forEach((line, i) => { if (line.startMs !== null && line.startMs <= time) active = i; });
  return active;
}
export function normalizeSearch(value) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase(); }
export function readSession(value, songs) {
  if (!value || typeof value !== 'object' || !songs.some(song => song.id === value.songId)) return null;
  return { songId: value.songId, time: Number.isFinite(value.time) ? Math.max(0, value.time) : 0, ...(typeof value.entryKey === 'string' ? {entryKey:value.entryKey} : {}) };
}
export function savedPosition(song, time) {
  return song ? { songId: song.id, time: Number.isFinite(time) ? Math.max(0, time) : 0, ...(song.entryKey ? {entryKey:song.entryKey} : {}) } : null;
}

export function concertRepertoire(base, additions, songs) {
  const entries = base.map(song => ({...song, entryKey:`base:${song.id}`}));
  if (!Array.isArray(additions)) return entries;
  const known = new Map(songs.map(song => [song.id, song]));
  const used = new Set(entries.map(entry => entry.entryKey));
  for (const item of additions) {
    if (!item || typeof item.key !== 'string' || !item.key.startsWith('insert:') || used.has(item.key) || typeof item.after !== 'string') continue;
    const index = entries.findIndex(entry => entry.entryKey === item.after);
    const song = known.get(item.songId);
    if (index < 0 || !song) continue;
    entries.splice(index + 1, 0, {...song, entryKey:item.key});
    used.add(item.key);
  }
  return entries;
}
