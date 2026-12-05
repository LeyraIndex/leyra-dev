import test from 'node:test';
import assert from 'node:assert/strict';
import { rememberShowcase, recentShowcases, recentShowcaseLimit, recentlyViewedOpen, setRecentlyViewedOpen, removeRecentShowcase, clearRecentShowcases } from '../js/showcase-recent.mjs';

const profile = n => ({id:'p-'+n.toString(16).padStart(32,'0'), name:`Fictional test ${n}`});
const browserStorage = () => {
  const values = new Map();
  return {getItem: key=>values.get(key),setItem: (key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
};

test('Only eight unique successful visits remain, newest first', () => {
  const storage = browserStorage();
  for(let n=1;n<=10;n++) rememberShowcase(profile(n),storage);
  assert.equal(recentShowcases(storage).length,recentShowcaseLimit);
  assert.deepEqual(recentShowcases(storage),Array.from({length:8},(_,n)=>profile(10-n)));
  rememberShowcase(profile(5),storage);
  assert.equal(recentShowcases(storage)[0].id,profile(5).id);
  assert.equal(new Set(recentShowcases(storage).map(row=>row.id)).size,8);
});

test('Demos and unrelated data are not stored', () => {
  const storage=browserStorage();
  rememberShowcase({id:'DEMO-001',name:'Not real'},storage);
  rememberShowcase({...profile(1),uid:'700000000',stats:{abyss:{floor:10}}},storage);
  assert.deepEqual(recentShowcases(storage),[profile(1)]);
});

test('Recently viewed opens by default and stores the collapse preference separately', () => {
  const storage=browserStorage();
  assert.equal(recentlyViewedOpen(storage),true);
  setRecentlyViewedOpen(false,storage);
  rememberShowcase(profile(1),storage);
  rememberShowcase(profile(2),storage);
  removeRecentShowcase(profile(1).id,storage);
  assert.deepEqual(recentShowcases(storage),[profile(2)]);
  clearRecentShowcases(storage);
  assert.deepEqual(recentShowcases(storage),[]);
  assert.equal(recentlyViewedOpen(storage),false);
});
