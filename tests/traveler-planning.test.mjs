import test from 'node:test';
import assert from 'node:assert/strict';
import { travelerBase, travelerBases, travelerCollectionLevel, travelerElement, travelerElements, travelerForm, travelerId, travelerIdentity, travelerOwned } from '../js/traveler-planning.mjs';

test('planner and collection can group Traveler without replacing individual form IDs', () => {
  for (const base of travelerBases) for(const [element] of travelerElements) {
    const id=travelerForm(base,element);
    assert.equal(travelerBase(id),base);
    assert.equal(travelerElement(id),element);
    assert.equal(travelerIdentity(id),travelerId);
  }
  assert.equal(travelerIdentity('c-10000021'),'c-10000021');
  assert.equal(travelerElement(travelerId),'');
  assert.equal(travelerForm(travelerId,'Other'),'');
});
test('legacy ownership and character level can be read without rewriting old records', () => {
  const rows = {'c-10000005': {owned:false}, 'c-10000007-705': {owned:true,level:60,talents:{skill:6}}};
  assert.equal(travelerOwned(rows),true);
  assert.equal(travelerCollectionLevel(rows),60);
  assert.equal(travelerCollectionLevel({...rows,'c-10000005':{owned:true,level:64}}),64);
  assert.deepEqual(rows['c-10000007-705'].talents,{skill:6});
});
