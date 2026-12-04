import { travelerBase, travelerElement } from './traveler-planning.mjs?v=20261204.planner-merged-traveler';

const profileId = /^p-[0-9a-f]{32}$/;
const buildId = /^b-[a-zA-Z0-9_-]{1,100}$/;
const isTraveler = row => travelerBase(row?.characterId) || /^(aether|lumine|traveler|traveller)(?:\s*\([^)]+\))?$/i.test(row?.name ?? '');
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max ? value : undefined;

export function travelerShowcaseRow(build) {
  if (!travelerBase(build?.characterId)) return null;
  const levels = Array.isArray(build.talents) ? build.talents : [];
  const talents = Object.fromEntries(['normal','skill','burst'].flatMap((key, index) => {
    const level = Array.isArray(levels[index]) ? levels[index][1] : build.talents?.[key];
    return integer(level, 1, 20) === undefined ? [] : [[key,level]];
  }));
  return {
    characterId:build.characterId, element:travelerElement(build.characterId) || build.element,
    level:integer(build.level, 1, 100),
    constellation:integer(build.constellations, 0, 6), talents,
    observedAt:build.updatedAt,
    weapon:build.weapon?.itemId ? { itemId:build.weapon.itemId, name:build.weapon.name ?? 'Weapon',
      level:integer(build.weapon.level, 1, 100), refinement:integer(build.weapon.refinement, 1, 5) } : undefined,
  };
}

export async function readCollectionTraveler(request, active) {
  if (!active()) return null;
  const account = await request('account', { operation:'state' });
  if (!active()) return null;
  if (!Array.isArray(account?.owned)) throw new Error('Linked accounts unavailable.');
  const links = account.owned.filter(link => link?.published && !link.removed && !link.banned && profileId.test(link.id))
    .sort((a,b) => Number(Boolean(b.primary)) - Number(Boolean(a.primary)));
  const seen = new Set();
  for (const link of links) {
    if (!active()) return null;
    if (seen.has(link.id)) continue;
    seen.add(link.id);
    const profile = await request('profile', { id:link.id }).catch(() => null);
    if (!active()) return null;
    const ids = [...new Set((Array.isArray(profile?.showcase) ? profile.showcase : [])
      .filter(row => isTraveler(row) && buildId.test(row.id)).map(row => row.id))];
    const records = (await Promise.all(ids.map(id => request('build', {id}).catch(() => null))))
      .filter(build => !build?.playerId || build.playerId === link.id).map(travelerShowcaseRow).filter(Boolean);
    if (!active()) return null;
    // Do not mix the level or talents of Travelers from different UIDs.
    if (records.length) return records;
  }
  return [];
}
