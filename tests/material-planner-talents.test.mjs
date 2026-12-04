import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateTalentPlan, mergePlannerMaterials, talentAscensionNote } from '../js/material-planner-talents.mjs';
import { calculatePlan } from '../js/material-plan.mjs';
const catalog = JSON.parse(readFileSync(new URL('../assets/data/material-planner.json',import.meta.url)));
const data = JSON.parse(readFileSync(new URL('../assets/data/material-planner-talents.json',import.meta.url)));
const klee = catalog.characters.find(x=>x.name==='Klee');
test('Klee triple crown matches listed material and Mora totals', () => {
  const x = calculateTalentPlan(Array(3).fill({from:1,to:10}),data,klee.id);
  assert.equal(x.mora,4957500);
  assert.equal(x.materials.get('104319'),3);
  assert.deepEqual(['104301','104302','104303'].map(id=>x.materials.get(id)),[9,63,114]);
  assert.equal(talentAscensionNote(x.minStage),80);
  const a=calculatePlan({from:1,fromStage:0,to:90,toStage:6},klee,catalog.exp);
  assert.equal(a.mora+x.mora,7050030);
  assert.equal(mergePlannerMaterials(a.materials,x.materials).get('112008'),36);
});
test('plans only levels actually selected and never counts a free level', () => {
  const x=calculateTalentPlan([{from:1,to:1},{from:6,to:7},{from:10,to:10}],data,klee.id);
  assert.equal(x.mora,120000);
  assert.equal(x.minStage,5);
  assert.equal(x.materials.get('104303'),4);
  assert.ok(calculateTalentPlan([{from:8,to:7}],data,klee.id).error);
  assert.equal(calculateTalentPlan([{from:1,to:10}],data,'unavailable').missing,true);
  assert.equal(calculateTalentPlan([],data,klee.id).mora,0);
});
test('Traveler variants use their element rather than sharing a default', () => {
  const a=calculateTalentPlan([{from:1,to:2}],data,'c-10000005-504');
  const p=calculateTalentPlan([{from:1,to:2}],data,'c-10000005-502');
  assert.equal(a.materials.get('104301'),3);
  assert.equal(p.materials.get('104347'),3);
  assert.equal(data.byCharacter['c-10000005'],undefined);
  assert.equal(Object.keys(data.byCharacter).length,136);
});
