import { readJson } from './common.mjs';
import { selectCandidate } from './select-lrclib.mjs';
const report = await readJson('reports/private/lyrics-tour-review.json');
let saved = 0, existing = 0, ambiguous = 0, invalid = 0;
for (const song of report.songs) {
  const matches = song.candidates.filter(c => c.exactAlbum && c.durationDifferenceSeconds !== null && c.durationDifferenceSeconds <= 2 && !c.instrumental && (c.hasPlain || c.hasSynced));
  if (matches.length !== 1) { ambiguous++; continue; }
  try { await selectCandidate({songId:song.songId, candidateId:matches[0].id, selectionReason:'Only candidate with exact album and duration within 2 seconds of provisional MusicBrainz reference; version not verified'}); saved++; }
  catch (error) {
    if (error.code === 'EEXIST') existing++;
    else { invalid++; console.error(`${song.songId}: selection failed: ${error.message}`); }
  }
}
console.log(`Provisional tour selections: ${saved} saved, ${existing} existing, ${ambiguous} unresolved, ${invalid} failed. All versions remain unverified.`);
if (invalid) process.exitCode = 1;
