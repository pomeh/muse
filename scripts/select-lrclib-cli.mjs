import { selectCandidate } from './select-lrclib.mjs';
const [songId, id, ...extra] = process.argv.slice(2);
if (!songId || !/^\d+$/.test(id ?? '') || extra.length) throw new Error('Usage: data:select-lyrics -- SONG_ID LRCLIB_ID');
console.log(`Saved private candidate: ${await selectCandidate({songId, candidateId:Number(id)})}`);
