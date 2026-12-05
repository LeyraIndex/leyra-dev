import test from 'node:test';
import assert from 'node:assert/strict';
import { showcaseEndgame } from '../js/showcase-endgame.mjs';

test('Public Endgame values are formatted without replacing missing data', () => {
  const values = showcaseEndgame({ abyss:{floor:12,chamber:3}, theater:{act:10}, stygian:{difficulty:5,seconds:124} });
  assert.deepEqual(values.map(mode=>mode.value), ['12-3','Act 10','Fearless']);
  assert.equal(values[2].detail,'2:04');
  assert.deepEqual(showcaseEndgame({abyss:{floor:11}}).map(mode=>mode.value),['Floor 11',null,null]);
  assert(showcaseEndgame(null).every(mode=>!mode.value&&!mode.detail));
});
