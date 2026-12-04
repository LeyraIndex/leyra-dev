import test from 'node:test';
import assert from 'node:assert/strict';
import { matchPlannerShowcase, plannerSearchKey, readPlannerFavorites, readPlannerShowcase, writePlannerFavorites } from '../js/material-planner-characters.mjs';

const publicId = 'p-' + 'a'.repeat(32);
const otherId = 'p-' + 'b'.repeat(32);

test('loads only distinct published linked profiles, and stops when account changes', async () => {
  const calls = [];
  const sample = [{ name: 'Amber' }];
  const request = async (action, options) => {
    calls.push([action, options]);
    return action === 'account' ? {owned:[{id:publicId,published:true},{id:publicId,published:true},
      {id:otherId,published:false},{id:otherId,published:true,removed:true},{id:'invalid',published:true}]} : {showcase:sample};
  };
  assert.deepEqual(await readPlannerShowcase(request, () => true), {profiles:sample,failed:false});
  assert.deepEqual(calls, [['account',{operation:'state'}], ['profile',{id:publicId}]]);
  assert.equal(await readPlannerShowcase(request, () => false), null);
  let active = true;
  assert.equal(await readPlannerShowcase(async () => {active = false; return {owned:[]};}, () => active), null);
});

test('maps duplicate and legacy showcase rows to unique catalogue entries', () => {
  const characters = new Map([
    ['c-10000021',{id:'c-10000021',name:'Amber'}],
    ['c-10000042',{id:'c-10000042',name:'Keqing'}],
    ['c-10000005-505',{id:'c-10000005-505',name:'Traveler (Cryo)'}],
    ['c-10000007-705',{id:'c-10000007-705',name:'Traveler (Cryo)'}],
  ]);
  assert.deepEqual([...matchPlannerShowcase(characters, [
    {characterId:10000021},{name:'AMBER'},{name:'Keqing'},{characterId:'c-10000007',element:'Cryo',name:'Traveler'},
    {name:'Traveler',element:'Cryo'},{name:'unknown'},
  ])], ['c-10000021','c-10000042','c-10000007-705']);
  assert.equal(plannerSearchKey('  Káveh '), 'kaveh');
});

test('favorites round trip without mixing in private records or invalid IDs', () => {
  let value;
  const storage = {getItem:()=>value,setItem:(_,json)=>value=json};
  writePlannerFavorites(new Set(['c-10000021','c-10000007-705','invalid']),storage);
  assert.deepEqual([...readPlannerFavorites(storage)],['c-10000021','c-10000007-705']);
});

test('Traveler variants share a picker identity but only expose their own elements', async () => {
  const { plannerCharacterBase, plannerTravelerOptions } = await import('../js/material-planner-characters.mjs');
  const catalogue = new Map([
    ['c-10000005', { id:'c-10000005', name:'Aether' }],
    ['c-10000005-505', { id:'c-10000005-505', name:'Aether (Cryo)' }],
    ['c-10000005-504', { id:'c-10000005-504', name:'Aether (Anemo)' }],
    ['c-10000007-703', { id:'c-10000007-703', name:'Lumine (Hydro)' }],
  ]);
  assert.equal(plannerCharacterBase('c-10000005-505'), 'c-10000005');
  assert.equal(plannerCharacterBase('c-10000007-703'), 'c-10000007');
  assert.equal(plannerCharacterBase('c-10000021'), 'c-10000021');
  assert.deepEqual(plannerTravelerOptions(catalogue,'c-10000005-505').map(x=>x.element),['Anemo','Cryo']);
  assert.deepEqual(plannerTravelerOptions(catalogue,'c-10000007').map(x=>x.element),['Hydro']);
});
