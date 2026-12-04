// Display grouping is deliberately used only by the Planner and My Collection.
export const travelerId = 'c-10000005';
export const travelerBases = Object.freeze([travelerId, 'c-10000007']);
export const travelerPortraitFiles = Object.freeze(['UI_AvatarIcon_PlayerBoy','UI_AvatarIcon_PlayerGirl']);
export const travelerElements = Object.freeze(Object.entries({
  Anemo:'04', Geo:'06', Electro:'07', Dendro:'08', Hydro:'03', Pyro:'02', Cryo:'05',
}));

export const travelerBase = id => typeof id === 'string' ? id.match(/^(c-1000000[57])(?:-\d{1,10})?$/)?.[1] ?? '' : '';
export const travelerIdentity = id => travelerBase(id) ? travelerId : id;
export const travelerForm = (base, element) => {
  const match = travelerElements.find(([name]) => name === element);
  return travelerBases.includes(base) && match ? base + '-' + base.at(-1) + match[1] : '';
};
export const travelerElement = id => travelerElements.find(([element]) =>
  travelerForm(travelerBase(id), element) === id && id.includes('-'))?.[0] ?? '';
export const travelerSearch = 'traveler traveller travaler aether lumine';
export const travelerOwned = (rows, observed = []) => Object.entries(rows)
  .some(([id,row]) => travelerBase(id) && row.owned) || (!Object.entries(rows).some(([id]) => travelerBase(id)) && observed.length > 0);
export const travelerCollectionLevel = rows => rows[travelerId]?.level ?? Object.entries(rows)
  .filter(([id,row]) => travelerBase(id) && Number.isInteger(row.level))
  .map(([,row]) => row.level).sort((a,b) => b-a)[0];
