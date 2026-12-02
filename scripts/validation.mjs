import { normalize } from './common.mjs';
export function validateTour(data) {
  const errors = [];
  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.songs) || data.songs.length !== 29) return ['Expected schema v1 and 29 songs'];
  if (typeof data.tourId !== 'string' || !data.tourId) errors.push('Missing tour ID');
  const ids = new Set(), titles = new Set();
  for (const s of data.songs) {
    if (!s || typeof s !== 'object') { errors.push('Invalid song'); continue; }
    if (typeof s.id !== 'string' || !/^muse-[a-z0-9-]+$/.test(s.id) || ids.has(s.id)) errors.push(`Invalid or duplicate ID: ${s.id}`);
    ids.add(s.id);
    const key = normalize(typeof s.title === 'string' ? s.title : '');
    if (!key || titles.has(key) || typeof s.album !== 'string' || !s.album.trim()) errors.push(`Missing or duplicate title/album: ${s.id}`);
    titles.add(key);
  }
  if (!Array.isArray(data.observations?.configurations)) errors.push('Missing observations');
  else for (const c of data.observations.configurations) {
    if (!Array.isArray(c.variants)) errors.push('Invalid configuration variants');
    else for (const id of c.variants) if (!ids.has(id)) errors.push(`Unknown variant: ${id}`);
  }
  return errors;
}
