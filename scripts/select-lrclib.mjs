import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readJson } from './common.mjs';
import { parseLrc } from './lrc.mjs';

export async function selectCandidate({songId, candidateId, selectionReason = 'Explicit candidate selection; version not verified', inputDir='data/private/lrclib', outputDir='data/private/lyrics'}) {
  if (!/^[a-z0-9-]+$/.test(songId) || !Number.isSafeInteger(candidateId) || candidateId < 1) throw new Error('Invalid song or candidate ID');
  const search = await readJson(join(inputDir, `${songId}.json`));
  if (search.songId !== songId) throw new Error('Song ID mismatch');
  const found = search.candidates.filter(c => c.id === candidateId);
  if (found.length !== 1) throw new Error('Candidate ID missing or duplicated');
  const candidate = found[0];
  let lines, syncType;
  if (candidate.syncedLyrics) {
    lines = parseLrc(candidate.syncedLyrics);
    syncType = 'line';
  } else if (candidate.plainLyrics) {
    lines = candidate.plainLyrics.replace(/^\uFEFF/, '').split(/\r?\n/).map(text => ({text, startMs:null}));
    syncType = 'none';
  } else throw new Error('Candidate contains no lyrics');
  if (!lines.some(line => line.text.trim())) throw new Error('Lyrics contain no text');
  const result = {schemaVersion:1, songId, syncType, source:candidate.source, selectedCandidateId:candidateId, selectionReason, searchedAt:search.searchedAt, selectedAt:new Date().toISOString(), versionVerified:false, publicationPermission:'unverified', lines};
  await mkdir(outputDir, {recursive:true, mode:0o700});
  const path = join(outputDir, `${songId}.json`);
  await writeFile(path, JSON.stringify(result, null, 2) + '\n', {flag:'wx', mode:0o600});
  return path;
}
