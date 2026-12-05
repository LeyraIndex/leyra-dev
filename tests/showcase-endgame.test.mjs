import test from 'node:test';
import assert from 'node:assert/strict';
import { showcaseEndgame } from '../js/showcase-endgame.mjs';

test('Public Endgame values are formatted without replacing missing data', () => {
  const values = showcaseEndgame({ abyss:{floor:12,chamber:3}, theater:{act:10}, stygian:{difficulty:5,seconds:124} });
  assert.deepEqual(values.map(mode=>mode.value), ['12-3','Act 10','Fearless']);
  assert.equal('detail' in values[2], false);
  assert.equal(showcaseEndgame({ stygian: { seconds: 127 } })[2].value, null);
  assert.deepEqual(showcaseEndgame({abyss:{floor:11}}).map(mode=>mode.value),['Floor 11',null,null]);
  assert(showcaseEndgame(null).every(mode=>!mode.value));
});

test('Stygian uses its UID-profile medal only for known difficulty tiers', () => {
  for (let tier = 1; tier <= 6; tier++) {
    assert.equal(showcaseEndgame({stygian:{difficulty:tier}})[2].badge, `https://enka.network/ui/UI_LeyLineChallenge_Medal_${tier}.png`);
  }
  assert.equal(showcaseEndgame({stygian:{difficulty:7}})[2].badge, null);
  assert.equal(showcaseEndgame({})[2].badge, null);
});
