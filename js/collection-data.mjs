export const collectionFormat = 'leyra.collection';
export const maxCollectionBytes = 400000;
export const talentKeys = ['normal', 'skill', 'burst'];
export const emptyCollection = () => ({ format: collectionFormat, version: 1, characters: {}, weapons: {} });
export const characterId = /^c-[1-9]\d{0,9}(?:-\d{1,10})?$/;
export const weaponId = /^[1-9]\d{0,9}$/;
const copyId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const keys = (value, allowed) => object(value) && Object.keys(value).every(key => allowed.includes(key));
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const optional = (value, min, max) => value === undefined || integer(value, min, max);

export function validateCollection(value) {
  if (!keys(value, ['format', 'version', 'characters', 'weapons']) ||
      value.format !== collectionFormat || value.version !== 1 ||
      !object(value.characters) || !object(value.weapons) ||
      new TextEncoder().encode(JSON.stringify(value)).length > maxCollectionBytes) {
    throw new Error('Choose a valid Leyra Collection version 1 file (up to 400 KB).');
  }
  for (const [id, row] of Object.entries(value.characters)) {
    if (!characterId.test(id) || !keys(row, ['owned', 'level', 'constellation', 'talents']) ||
        typeof row.owned !== 'boolean' || !optional(row.level, 1, 100) || !optional(row.constellation, 0, 6) ||
        (row.talents !== undefined && (!keys(row.talents, talentKeys) ||
          Object.values(row.talents).some(level => !integer(level, 1, 20))))) {
      throw new Error(`Invalid character entry: ${id}.`);
    }
  }
  for (const [id, row] of Object.entries(value.weapons)) {
    if (!copyId.test(id) || !keys(row, ['weaponId', 'level', 'refinement']) ||
        typeof row.weaponId !== 'string' || !weaponId.test(row.weaponId) ||
        !optional(row.level, 1, 100) || !optional(row.refinement, 1, 5)) {
      throw new Error(`Invalid weapon copy: ${id}.`);
    }
  }
  return value;
}

function stable(value) {
  if (!object(value)) return JSON.stringify(value);
  return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}';
}

export function previewCollection(current, incoming) {
  const changes = [];
  for (const section of ['characters', 'weapons']) {
    for (const [id, after] of Object.entries(incoming[section])) {
      const before = current[section][id];
      if (section === 'weapons' && before && before.weaponId !== after.weaponId) {
        throw new Error(`Weapon copy ${id} refers to two different weapons.`);
      }
      if (stable(before) !== stable(after)) changes.push({ section, id, before, after });
    }
  }
  return changes;
}

export function applyCollectionChanges(current, changes) {
  const next = structuredClone(current);
  for (const { section, id, after } of changes) {
    if (after === undefined) delete next[section][id];
    else next[section][id] = structuredClone(after);
  }
  return validateCollection(next);
}

export const browserCollectionKey = 'leyra.collection.v1';

export function browserCollection(storage = localStorage) {
  const raw = storage.getItem(browserCollectionKey);
  return { revision: raw, collection: raw === null ? emptyCollection() : validateCollection(JSON.parse(raw)), showcase: [] };
}

export function hasCollectionEntries(collection) {
  return ['characters', 'weapons'].some(category => Object.keys(collection[category]).length > 0);
}

export class CollectionConflict extends Error {
  constructor() {
    super('Your collection changed elsewhere. Review your edits against the latest version before saving.');
  }
}

export async function saveBrowserCollection(revision, collection, storage = localStorage, locks = navigator.locks) {
  const save = () => {
    if (browserCollection(storage).revision !== revision) throw new CollectionConflict();
    storage.setItem(browserCollectionKey, JSON.stringify(validateCollection(collection)));
    return browserCollection(storage);
  };
  return locks ? locks.request(browserCollectionKey, save) : save();
}
