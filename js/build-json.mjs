import { isGameAsset } from './game.mjs';
import { slots } from './cv.mjs';

export const buildJsonLimit = 64 * 1024;
export const buildStoragePrefix = 'leyra.local-build.v1.';
const format = 'leyra.build';
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const int = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 240;
const asset = value => isGameAsset(value) ? value : undefined;

function optional(value, valid) {
  if (value == null) return undefined;
  if (!valid(value)) throw new Error('The build contains an invalid field.');
  return value;
}

function list(value, limit, project) {
  if (value == null) return undefined;
  if (!Array.isArray(value) || value.length > limit) throw new Error('The build contains an invalid list.');
  return value.map(project);
}

function stats(value, limit) {
  return list(value, limit, row => {
    if (!Array.isArray(row) || !text(row[0]) || !(Number.isFinite(row[1]) || text(row[1]))) {
      throw new Error('The build contains an invalid stat.');
    }
    return [row[0], row[1]];
  });
}

function equipment(value, artifact = false) {
  if (value == null) return undefined;
  if (!object(value)) throw new Error('The build contains invalid equipment.');
  const fields = {
    name: optional(value.name, text),
    itemId: optional(value.itemId, id => /^\d{1,10}$/.test(String(id)) && ['string', 'number'].includes(typeof id)),
    icon: asset(value.icon),
    level: optional(value.level, n => int(n, 0, artifact ? 20 : 100)),
  };
  if (artifact) return {
    ...fields,
    setId: optional(value.setId, id => /^\d{1,10}$/.test(String(id)) && ['string', 'number'].includes(typeof id)),
    rarity: optional(value.rarity, n => int(n, 1, 5)),
    mainStat: optional(value.mainStat, text),
    substats: stats(value.substats, 4),
  };
  return {
    ...fields,
    refinement: optional(value.refinement, n => int(n, 1, 5)),
    promote: optional(value.promote, n => int(n, 0, 6)),
  };
}

export function buildDocument(build) {
  if (!object(build) || !text(build.name) || (build.artifacts != null && !object(build.artifacts))) {
    throw new Error('The build has an invalid character or artifact collection.');
  }
  // Project only card fields. Player identity, server IDs, rankings and save metadata stay out of JSON.
  return { format, version: 1, build: {
    name: build.name,
    characterId: optional(build.characterId, id => typeof id === 'string' && /^c-\d{1,10}(?:-\d{1,10})?$/.test(id)),
    element: optional(build.element, text),
    weaponType: optional(build.weaponType, text),
    level: optional(build.level, n => int(n, 1, 100)),
    constellations: optional(build.constellations, n => int(n, 0, 6)),
    portrait: asset(build.portrait),
    artwork: asset(build.artwork),
    weapon: equipment(build.weapon),
    stats: stats(build.stats, 70),
    constellationIcons: list(build.constellationIcons, 6, value => asset(value) ?? null),
    talents: list(build.talents, 12, row => {
      if (!Array.isArray(row) || !text(row[0])) throw new Error('The build contains an invalid talent.');
      return [row[0], optional(row[1], n => int(n, 0, 30)) ?? null, asset(row[2]) ?? null,
        optional(row[3], n => int(n, 0, 30)) ?? null];
    }),
    setBonuses: list(build.setBonuses, 10, value => {
      if (!text(value)) throw new Error('The build contains an invalid set bonus.');
      return value;
    }),
    artifacts: Object.fromEntries(slots.flatMap(slot => {
      const row = equipment(build.artifacts?.[slot], true);
      return row ? [[slot, row]] : [];
    })),
  } };
}

export function parseBuildJson(raw) {
  if (new TextEncoder().encode(raw).length > buildJsonLimit) throw new Error('Choose a build JSON file up to 64 KiB.');
  const document = JSON.parse(raw.replace(/^\uFEFF/, ''));
  if (document?.format !== format || document.version !== 1) throw new Error('Choose a Leyra Build JSON v1 file.');
  return buildDocument(document.build);
}

export async function buildStorageKey(document) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(document))));
  return buildStoragePrefix + Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}

export function localBuilds(storage = localStorage) {
  const builds = new Map();
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key?.startsWith(buildStoragePrefix)) continue;
    try { builds.set(key, parseBuildJson(storage.getItem(key)).build); }
    catch { /* Leave unreadable entries intact. */ }
  }
  return builds;
}

export async function storeBuild(document, storage = localStorage) {
  const key = await buildStorageKey(document);
  const added = storage.getItem(key) === null;
  if (added) storage.setItem(key, JSON.stringify(document));
  return { key, added };
}
