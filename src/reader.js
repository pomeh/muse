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
  return { songId: value.songId, time: Number.isFinite(value.time) ? Math.max(0, value.time) : 0 };
}
export function savedPosition(song, time) {
  return song ? { songId: song.id, time: Number.isFinite(time) ? Math.max(0, time) : 0 } : null;
}
