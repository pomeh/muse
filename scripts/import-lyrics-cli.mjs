import { importLyrics } from './import-lyrics.mjs';
const args = process.argv.slice(2);
const options = {};
for (let i = 0; i < args.length; i += 2) {
  if (!['--file','--song','--source','--permission-note'].includes(args[i]) || !args[i + 1] || args[i + 1].startsWith('--') || options[args[i]]) throw new Error('Usage: --file PATH --song ID --source SOURCE --permission-note NOTE');
  options[args[i]] = args[i + 1];
}
if (!options['--file'] || !options['--song'] || !options['--source'] || !options['--permission-note']) throw new Error('Usage: --file PATH --song ID --source SOURCE --permission-note NOTE');
const result = await importLyrics({input:options['--file'], songId:options['--song'], source:options['--source'], permissionNote:options['--permission-note']});
console.log(`Imported ${result.lines} lines to ${result.path}; publication remains disabled.`);
