import { readJson } from './common.mjs';
import { validateTour } from './validation.mjs';
const errors = validateTour(await readJson('data/tour.json'));
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('Catalogue structure valid; source claims and external matches remain unverified.');
