import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setlists } from '../src/setlists.js';

test('concert navigation follows the Amsterdam reference concerts', () => {
  const expected = ['Clearest Blue', 'Hexagons', 'The Sickness in You & I', null, 'Interlude', 'Hysteria', 'Cryogen', 'Supermassive Black Hole', 'The Dark Forest', 'Kill or Be Killed', 'Be With You', '[Drill Sergeant]', 'Psycho', 'Madness', 'Plug In Baby', 'Hanging in Victory Square', null, '[JFK]', 'Uprising', 'Knights of Cydonia', 'The 2nd Law: Isolated System', 'Nightshift Superstar', 'Algorithm', 'Undisclosed Desires', 'Prelude', 'Starlight', 'Take a Bow'];
  for (const [version, variants] of Object.entries({A:['Hush', 'Time Is Running Out'], B:['Unravelling', 'Map of the Problematique']})) {
    let i = 0;
    assert.deepEqual(setlists[version].map(song => song.title), expected.map(title => title ?? variants[i++]));
  }
});
