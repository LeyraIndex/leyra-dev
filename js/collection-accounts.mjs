import { browserCollection, browserCollectionKey, characterId, CollectionConflict, emptyCollection,
  saveBrowserCollection, talentKeys, validateCollection } from './collection-data.mjs';
import { uidRegion } from './regions.mjs';
import { travelerElement } from './traveler-planning.mjs?v=20261204.planner-merged-traveler';

const profilePattern = /^p-[0-9a-f]{32}$/;
const ownerPattern = /^[a-zA-Z0-9_-]{1,128}$/;
const scopePattern = /^[a-zA-Z0-9_-]{1,128}\/p-[0-9a-f]{32}$/;
const buildPattern = /^b-[a-zA-Z0-9_-]{1,100}$/;
const maxShowcaseBuilds = 12;
const number = (val, min, max) => Number.isInteger(val) && val >= min && val <= max ? val : undefined;

export function collectionScope(owner, profileId) {
  if (!profileId) return '';
  if (!ownerPattern.test(owner ?? '') || !profilePattern.test(profileId)) throw new Error('Invalid linked collection.');
  return owner + '/' + profileId;
}

export function scopedCollectionStorageKey(scope) {
  if (!scope) return browserCollectionKey;
  if (!scopePattern.test(scope)) throw new Error('Invalid linked collection.');
  return browserCollectionKey + ':' + scope;
}

export function selectedCollectionProfileKey(owner) {
  if (!ownerPattern.test(owner ?? '')) throw new Error('Invalid collection owner.');
  return 'leyra.collection.active.v1:' + owner;
}

export function getSelectedCollectionProfile(owner, links = [], storage = globalThis.localStorage) {
  if (!owner) return '';
  try {
    const saved = storage.getItem(selectedCollectionProfileKey(owner));
    if (saved === '' || links.some(link => link.id === saved)) return saved;
  } catch { /* Without storage, use the primary account for this visit. */ }
  return (links.find(link => link.primary) ?? links[0])?.id ?? '';
}

export function setSelectedCollectionProfile(owner, id, storage = globalThis.localStorage) {
  if (!owner || (id && !profilePattern.test(id))) return false;
  try {
    storage.setItem(selectedCollectionProfileKey(owner), id || '');
    return true;
  } catch { return false; }
}

export function loadScopedCollection(scope, storage = globalThis.localStorage) {
  if (!scope) return browserCollection(storage);
  const revision = storage.getItem(scopedCollectionStorageKey(scope));
  if (revision === null) return { revision, collection:emptyCollection(), showcase:[] };
  const doc = JSON.parse(revision);
  return { revision, collection:validateCollection(doc?.collection),
    showcase:Array.isArray(doc?.showcase) ? doc.showcase : [] };
}

export async function saveScopedCollection(scope, revision, collection, storage = globalThis.localStorage, locks = globalThis.navigator?.locks) {
  if (!scope) return saveBrowserCollection(revision, collection, storage, locks);
  const key = scopedCollectionStorageKey(scope);
  const action = () => {
    const current = loadScopedCollection(scope, storage);
    if (current.revision !== revision) throw new CollectionConflict();
    storage.setItem(key, JSON.stringify({ collection:validateCollection(collection), showcase:current.showcase }));
    return loadScopedCollection(scope, storage);
  };
  return locks ? locks.request(key, action) : action();
}

export async function readCollectionAccounts(request, active) {
  if (!active()) return null;
  const state = await request('account', { operation:'state' });
  if (!active()) return null;
  if (!Array.isArray(state?.owned)) throw new Error('Linked Genshin UIDs couldn’t be loaded.');
  const ids = new Set();
  return state.owned.flatMap(row => {
    if (!profilePattern.test(row?.id ?? '') || ids.has(row.id)) return [];
    ids.add(row.id);
    // Keep unavailable links selectable for their previously saved browser records.
    const uid = String(row.uid ?? '');
    const lastFour = String(row.uidLastFour ?? row.lastFour ?? '').match(/\d{4}$/)?.[0];
    const name = typeof row.name === 'string' ? row.name.trim().slice(0,100) : '';
    return [{ id:row.id, name, ...(uidRegion(uid) ? {uid} : {}), ...(lastFour ? {lastFour} : {}),
      primary:Boolean(row.primary), published:Boolean(row.published), banned:Boolean(row.banned), removed:Boolean(row.removed) }];
  }).sort((a,b) => Number(b.primary) - Number(a.primary));
}

function normalizedId(value) {
  const raw = typeof value === 'number' || typeof value === 'string' ? String(value) : '';
  const id = raw.startsWith('c-') ? raw : 'c-' + raw;
  return characterId.test(id) ? id : null;
}

function sanitizeBuild(summary, build) {
  const id = normalizedId(build?.characterId ?? summary?.characterId);
  if (!id) return null;
  const values = build?.talents ?? summary?.talents;
  const talents = Object.fromEntries(talentKeys.flatMap((key,index) => {
    const entry = Array.isArray(values) ? values[index] : values?.[key];
    const level = number(Array.isArray(entry) ? entry[1] : entry, 1, 20);
    return level === undefined ? [] : [[key,level]];
  }));
  const level = number(build?.level ?? summary?.level, 1, 100);
  const constellation = number(build?.constellations ?? build?.constellation ?? summary?.constellation ?? summary?.constellations, 0, 6);
  const element = travelerElement(id) || build?.element || summary?.element;
  const itemId = String(build?.weapon?.itemId ?? '');
  const observedAt = typeof build?.updatedAt === 'string' && Number.isFinite(Date.parse(build.updatedAt)) ? build.updatedAt : undefined;
  return { characterId:id, level, constellation, talents, observedAt,
    ...(typeof element === 'string' ? {element:element.slice(0,20)} : {}),
    ...(/^[1-9]\d{0,9}$/.test(itemId) ? {weapon:{itemId, name:String(build.weapon.name ?? 'Weapon').slice(0,150),
      level:number(build.weapon.level,1,100), refinement:number(build.weapon.refinement,1,5)}} : {}) };
}

export function mergeShowcaseCharacters(collection, history, incoming) {
  const next = structuredClone(collection);
  const previous = new Map(history.map(row => [row.characterId,row]));
  const updated = new Map(previous);
  // A newer Showcase is not a full inventory; absence never removes a mark.
  for (const row of incoming) {
    const id = row.characterId;
    const old = previous.get(id);
    if (old?.observedAt && row.observedAt && Date.parse(row.observedAt) < Date.parse(old.observedAt)) continue;
    const saved = next.characters[id];
    const result = { ...saved, owned:saved?.owned ?? true };
    const talentCache = {...old?.talents};
    const current = {...old,...Object.fromEntries(Object.entries(row).filter(([,v])=>v !== undefined))};
    const adopt = (val, prev, incoming) => val === undefined || val === prev ? incoming : val;
    for (const key of ['level','constellation']) {
      if (row[key] !== undefined) result[key] = adopt(saved?.[key], old?.[key], row[key]);
    }
    const talents = {...saved?.talents};
    for (const key of talentKeys) if (row.talents[key] !== undefined) {
      talents[key] = adopt(saved?.talents?.[key], old?.talents?.[key], row.talents[key]);
      talentCache[key] = row.talents[key];
    }
    if (Object.keys(talents).length) result.talents = talents;
    next.characters[id] = result;
    current.talents = talentCache;
    updated.set(id,current);
  }
  return { collection:validateCollection(next), showcase:[...updated.values()] };
}

export async function syncLinkedCollection(request, active, link, scope, storage = globalThis.localStorage, locks = globalThis.navigator?.locks) {
  if (!active()) return null;
  if (!scopePattern.test(scope ?? '') || !profilePattern.test(link?.id ?? '') || scope.split('/')[1] !== link.id ||
      !link.published || link.banned || link.removed) throw new Error('Only this UID’s linked public Showcase can be imported.');
  const profile = await request('profile', { id:link.id });
  if (!active()) return null;
  if ((profile?.id && profile.id !== link.id) || !Array.isArray(profile?.showcase))
    throw new Error('This UID’s Showcase isn’t available.');
  const entries = [...new Map(profile.showcase.filter(row => buildPattern.test(row?.id ?? '')).map(row => [row.id,row])).values()].slice(0,maxShowcaseBuilds);
  const rows = new Map();
  let failed = 0;
  // Limit fan-out and stop on a UID change, sign-out or navigation.
  for (let offset=0; offset<entries.length && active(); offset+=3) {
    for (const result of await Promise.all(entries.slice(offset,offset+3).map(async entry => {
      try {
        const build = await request('build', {id:entry.id});
        if (!build || (build.playerId && build.playerId !== link.id)) return null;
        return sanitizeBuild(entry, build);
      } catch { return null; }
    }))) {
      if (!result) { failed++; continue; }
      if (!rows.has(result.characterId)) rows.set(result.characterId,result);
    }
  }
  const key = scopedCollectionStorageKey(scope);
  const action = () => {
    if (!active()) return null;
    const saved = loadScopedCollection(scope,storage);
    const incoming = [...rows.values()];
    const merged = mergeShowcaseCharacters(saved.collection, saved.showcase, incoming);
    const revision = JSON.stringify(merged);
    if (incoming.length && revision !== saved.revision) storage.setItem(key, revision);
    return { ...loadScopedCollection(scope,storage), imported:incoming.length, failed };
  };
  return locks ? locks.request(key,action) : action();
}
