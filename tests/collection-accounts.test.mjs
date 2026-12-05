import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectionScope, scopedCollectionStorageKey, getSelectedCollectionProfile, setSelectedCollectionProfile,
  loadScopedCollection, saveScopedCollection, readCollectionAccounts, mergeShowcaseCharacters, syncLinkedCollection,
} from '../js/collection-accounts.mjs';
import { emptyCollection, CollectionConflict, browserCollectionKey } from '../js/collection-data.mjs';

const uidA = 'p-' + 'a'.repeat(32), uidB = 'p-' + 'b'.repeat(32);
const owner = 'owner-fixture';
const scopeA = collectionScope(owner, uidA), scopeB = collectionScope(owner, uidB);
const linkA = { id:uidA, published:true, primary:true };
const linkB = { id:uidB, published:true };
const id = 'c-10000002', alt = 'c-10000003';
const local = () => {
  const values = new Map();
  return { getItem:(key)=>values.get(key) ?? null, setItem:(key,value)=>values.set(key,value) };
};
const request = (link, characterId = id) => async (action, {id:requested}) => {
  if (action === 'profile') {
    assert.equal(requested,link.id);
    return { id:link.id, showcase:[{id:'b-character'}] };
  }
  assert.equal(action,'build');
  return { playerId:link.id, characterId, level:80, constellations:2, talents:[['Attack',6],['Skill',8],['Burst',9]] };
};

test('linked profiles deduplicate and keep primary first without borrowing another account', async () => {
  const links = await readCollectionAccounts(async () => ({owned:[
    { ...linkB, uid:'742000002' }, { ...linkA, uid:'742000001' }, { ...linkA }, {id:'wrong'},
  ]}), () => true);
  assert.deepEqual(links.map(row=>row.id),[uidA,uidB]);
  const s = local();
  assert.equal(getSelectedCollectionProfile(owner,links,s),uidA);
  setSelectedCollectionProfile(owner,uidB,s);
  assert.equal(getSelectedCollectionProfile(owner,links,s),uidB);
  assert.equal(getSelectedCollectionProfile('other-owner',links,s),uidA);
  assert.equal(getSelectedCollectionProfile(owner,links.slice(0,1),s),uidA);
  setSelectedCollectionProfile(owner,'',s);
  assert.equal(getSelectedCollectionProfile(owner,links,s),'');
});

test('imports save marked characters and progression to the selected UID only', async () => {
  const s = local();
  const guest = emptyCollection();
  guest.characters[alt] = {owned:true,level:10};
  s.setItem(browserCollectionKey,JSON.stringify(guest));
  const result = await syncLinkedCollection(request(linkA), () => true, linkA, scopeA, s, null);
  assert.deepEqual(result.collection.characters[id],{owned:true,level:80,constellation:2,talents:{normal:6,skill:8,burst:9}});
  assert.equal(result.imported,1);
  assert.equal(result.showcase[0].characterId,id);
  await syncLinkedCollection(request(linkB,alt), () => true, linkB, scopeB, s, null);
  assert.deepEqual(Object.keys(loadScopedCollection(scopeB,s).collection.characters),[alt]);
  assert.deepEqual(Object.keys(loadScopedCollection(scopeA,s).collection.characters),[id]);
  assert.deepEqual(loadScopedCollection('',s).collection,guest);
  assert.deepEqual(loadScopedCollection(collectionScope('other-owner',uidA),s).collection,emptyCollection());
  const edited = structuredClone(result.collection);
  edited.characters[id].owned = false;
  await saveScopedCollection(scopeA,result.revision,edited,s,null);
  assert.equal(loadScopedCollection(scopeA,s).collection.characters[id].owned,false);
  await assert.rejects(saveScopedCollection(scopeA,result.revision,edited,s,null),CollectionConflict);
  assert.equal((await syncLinkedCollection(request(linkA),()=>true,linkA,scopeA,s,null)).collection.characters[id].owned,false);
});

test('new snapshots advance unedited values, preserving manual marks, edits and absent rows', () => {
  const own = emptyCollection();
  own.characters[id]={owned:false,level:90,constellation:1,talents:{skill:10,burst:8}};
  own.characters[alt]={owned:true,level:40};
  const old = [{characterId:id,level:80,constellation:1,talents:{skill:8,burst:8},observedAt:'2026-12-01'}];
  const next = [{characterId:id,level:85,constellation:2,talents:{normal:7,skill:9,burst:9},observedAt:'2026-12-04'}];
  const merged = mergeShowcaseCharacters(own,old,next);
  assert.deepEqual(merged.collection.characters[id],{owned:false,level:90,constellation:2,talents:{normal:7,skill:10,burst:9}});
  assert.deepEqual(merged.collection.characters[alt],own.characters[alt]);
  assert.equal(mergeShowcaseCharacters(merged.collection,merged.showcase,old).collection.characters[id].constellation,2);
});

test('a stale route, foreign build, or queued write after account switch cannot mix UIDs', async () => {
  const s = local();
  await assert.rejects(syncLinkedCollection(request(linkA),()=>true,linkA,scopeB,s),/Only this UID/);
  const mismatch = await syncLinkedCollection(async action=>action === 'profile'
    ? {id:uidA,showcase:[{id:'b-mismatch'}]} : {playerId:uidB,characterId:alt},()=>true,linkA,scopeA,s,null);
  assert.equal(mismatch.failed,1);
  assert.equal(s.getItem(scopedCollectionStorageKey(scopeA)),null);
  let live = true;
  const locks = {request: async(_key,fn)=>{ live = false; return fn(); }};
  assert.equal(await syncLinkedCollection(request(linkA),()=>live,linkA,scopeA,s,locks),null);
  assert.equal(s.getItem(scopedCollectionStorageKey(scopeA)),null);
});
