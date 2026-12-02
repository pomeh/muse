import { collectTour } from './collect-lyrics.mjs';
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !['--scope=tour', '--scope=catalog'].includes(args[0]))) throw new Error('Use --scope=tour or --scope=catalog');
await collectTour({ client: process.env.LRCLIB_CLIENT, scope: args[0]?.split('=')[1] ?? 'tour' });
