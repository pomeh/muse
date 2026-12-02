import { normalize } from './common.mjs';

// A release group is a logical album; an edition is provisional until reviewed.
export function selectGroups(groups, albums) {
  return albums.map(album => {
    const matches = groups.filter(g => g['primary-type'] === 'Album' && !(g['secondary-types'] || []).length && normalize(g.title) === normalize(album));
    if (matches.length !== 1) throw new Error(`Album ${album}: expected one studio release group, found ${matches.length}`);
    return matches[0];
  });
}
export function selectRelease(releases, album) {
  const eligible = releases.filter(r => r.status === 'Official' && /^\d{4}-\d{2}-\d{2}$/.test(r.date || '') && normalize(r.title || '') === normalize(album) && !/deluxe|bonus|anniversary|remaster|remix|special|expanded|live/i.test(r.disambiguation || ''));
  eligible.sort((a,b) => Number(b.country === 'GB') - Number(a.country === 'GB') || a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  if (!eligible.length) throw new Error(`Album ${album}: no suitable dated official edition; manual selection required`);
  return eligible[0];
}
export function normalizeTracks(release, album, tour) {
  if (!Array.isArray(release.media) || !release.media.length) throw new Error(`Album ${album}: missing tracklist`);
  const tracks = [];
  for (const medium of release.media) {
    if (!Array.isArray(medium.tracks) || !medium.tracks.length || medium['track-count'] !== medium.tracks.length) throw new Error(`Album ${album}: incomplete tracklist`);
    for (const track of medium.tracks) {
      if (!track.title || !track.recording?.id || !Number.isInteger(track.position)) throw new Error(`Album ${album}: invalid track`);
      const matches = tour.songs.filter(s => normalize(s.title) === normalize(track.title) && normalize(s.album) === normalize(album));
      if (matches.length > 1) throw new Error(`Ambiguous tour match for ${track.title}`);
      tracks.push({songId: matches[0]?.id || `mb-recording-${track.recording.id}`,title:track.title,disc:medium.position,position:track.position,recordingId:track.recording.id,durationMs:track.length ?? null,tourMatch:matches.length === 1});
    }
  }
  return tracks;
}
