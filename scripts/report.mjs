import { readJson } from './common.mjs';
const catalog = await readJson('data/tour.json');
let report;
try { report = await readJson('reports/private/lyrics-coverage.json'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
console.log(`Tour: ${catalog.songs.length} provisional titles`);
if (!report) console.log('Lyrics: not measured; video: not measured.');
else {
  for (const status of ['candidate','ambiguous','no_exact_match','error']) console.log(`${status}: ${report.songs.filter(s => s.status === status).length}`);
  console.log(`Not queried: ${catalog.songs.length - report.songs.length}; candidates do not prove recording match or reuse rights.`);
  console.log('Video: not measured.');
}
