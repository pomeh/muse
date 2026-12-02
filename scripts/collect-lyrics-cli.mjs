import { collectTour } from './collect-lyrics.mjs';
await collectTour({ client: process.env.LRCLIB_CLIENT });
