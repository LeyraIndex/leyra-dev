import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { availableStages, calculatePlan, persistPlanner, plannerKey, remaining, restorePlanner } from '../js/material-plan.mjs';
import { browserCollection, browserCollectionKey, emptyCollection } from '../js/collection-data.mjs';

const data = JSON.parse(await readFile(new URL('../assets/data/material-planner.json', import.meta.url)));
const amber = data.characters.find(character => character.id === 'c-10000021');
const fullPlan = { from: 1, fromStage: 0, to: 90, toStage: 6 };

test('Amber level 1 to 90 uses exact EXP and published ascension costs', () => {
  const result = calculatePlan(fullPlan, amber, data.exp);
  assert.equal(result.exp, 8_362_650);
  assert.equal(result.mora, 2_092_530);
  assert.equal(result.materials.get('100055'), 168);
  assert.equal(result.materials.get('104111'), 1);
  assert.equal(result.materials.get('113011'), 46);
  assert.deepEqual(result.steps.filter(step => step.type === 'ascend').map(step => step.level), [20, 40, 50, 60, 70, 80]);
  assert.equal(remaining(result.materials.get('100055'), 120), 48);
  assert.equal(remaining(result.materials.get('100055'), 200), 0);
});

test('level 40 and 40 ascended differ even at the same target level', () => {
  const target = { from: 40, to: 40, toStage: 2 };
  assert.deepEqual(availableStages(40), [1, 2]);
  assert.deepEqual(availableStages(41), [2]);
  assert.match(calculatePlan({ ...target, fromStage: null }, amber, data.exp).error, /ascension stage/);
  const before = calculatePlan({ ...target, fromStage: 1 }, amber, data.exp);
  const after = calculatePlan({ ...target, fromStage: 2 }, amber, data.exp);
  assert.equal(before.exp, 0);
  assert.equal(before.mora, 40_000);
  assert.ok(before.materials.size > 0);
  assert.deepEqual(before.steps, [{ type: 'ascend', stage: 2, level: 40, complete: true }]);
  assert.equal(after.mora, 0);
  assert.equal(after.materials.size, 0);
  assert.ok(calculatePlan({ ...target, fromStage: 2, toStage: 1 }, amber, data.exp).error);
});

test('unknown stages and EXP stay unknown and known amounts remain available', () => {
  const partial = calculatePlan(fullPlan, { ascension: { 1: amber.ascension[1] } }, data.exp);
  assert.equal(partial.missingCosts, true);
  assert.equal(partial.exp, 8_362_650);
  assert.equal(partial.mora, 1_692_530);
  assert.equal(partial.materials.get('100055'), 3);
  assert.equal(partial.steps.find(step => step.stage === 2).complete, false);
  const missing = calculatePlan(fullPlan, null, []);
  assert.equal(missing.exp, null);
  assert.equal(missing.mora, null);
  assert.equal(missing.missingCosts, true);
});

test('plans and stock restore independently from My Collection', () => {
  const collection = emptyCollection();
  collection.characters[amber.id] = { owned: true, level: 40 };
  const rawCollection = JSON.stringify(collection);
  const stored = new Map([[browserCollectionKey, rawCollection]]);
  const storage = { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) };
  assert.equal(browserCollection(storage).collection.characters[amber.id].level, 40);
  const state = { selected: amber.id, plans: new Map([[amber.id, { ...fullPlan, from: 40, fromStage: 2 }]]),
    stock: new Map([['item-100055', 120]]) };
  persistPlanner(state, storage);
  assert.deepEqual(restorePlanner(storage), state);
  assert.equal(stored.get(browserCollectionKey), rawCollection);
  assert.ok(stored.has(plannerKey));
});

test('XP book mix rounds per ascension phase, not across caps', async () => {
  const { planXpBooks } = await import('../js/material-plan.mjs');
  assert.deepEqual(planXpBooks([
    { type: 'level', exp: 19950 }, { type: 'ascend' }, { type: 'level', exp: 4950 },
  ]), { counts: [1, 1, 0], overflow: 100 });
  assert.deepEqual(planXpBooks([{ type: 'level', exp: 19901 }, { type: 'level', exp: 1 }]),
    { counts: [1, 0, 1], overflow: 1098 });
  assert.deepEqual(planXpBooks([]), { counts: [0, 0, 0], overflow: 0 });
  assert.equal(planXpBooks([{ type: 'level', exp: null }]), null);
});

test('purple-book estimate rounds the total once, like the 419-book reference', async () => {
  const { estimateHerosWit } = await import('../js/material-plan.mjs');
  assert.equal(estimateHerosWit(8_362_650), 419);
  assert.equal(estimateHerosWit(20_000), 1);
  assert.equal(estimateHerosWit(20_001), 2);
  assert.equal(estimateHerosWit(0), 0);
  assert.equal(estimateHerosWit(null), null);
});
