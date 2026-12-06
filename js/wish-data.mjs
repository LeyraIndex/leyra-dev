import { wishItemsById } from './wish-items.mjs?v=20261205.wish-item-ids';

export const maxWishFileBytes = 40 * 1024 * 1024;
export const banners = {
  '301': 'Character Event',
  '302': 'Weapon Event',
  '200': 'Standard',
  '500': 'Chronicled',
  '100': 'Beginner',
};
export const bannerOrder = ['301', '302', '200', '500', '100'];
const empty = () => ({ format: 'leyra.wishes', version: 1, accounts: [] });
export const uidPattern = /^[1-9]\d{8,9}$/;
const wishId = /^[1-9]\d{0,19}$/;
const legacyId = /^pm:[a-z0-9_:.-]{1,200}$/;
const isWishId = value => wishId.test(value) || legacyId.test(value);
const timePattern = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})?$/;
const numericIdOrder = (a, b) => a.id.length - b.id.length || (a.id < b.id ? -1 : Number(a.id > b.id));
function byId(a,b) {
  const leftLegacy = legacyId.test(a.id), rightLegacy = legacyId.test(b.id);
  return a.time.localeCompare(b.time) || Number(leftLegacy) - Number(rightLegacy) ||
    (leftLegacy ? (a.legacyOrder ?? 0) - (b.legacyOrder ?? 0) || a.id.localeCompare(b.id) : numericIdOrder(a,b));
}
const bannerKey = value => String(value) === '400' ? '301' : String(value);

function validPull(row, allowLegacy = false) {
  const { id, time } = row ?? {};
  const banner = bannerKey(row?.banner);
  const rank = row?.rank == null || row.rank === '' ? null : Number(row.rank);
  const itemId = row?.itemId == null || row.itemId === '' ? null : String(row.itemId);
  const name = row?.name == null || row.name === '' ? null : row.name;
  if (typeof id !== 'string' || !(allowLegacy ? isWishId(id) : wishId.test(id)) || !Object.hasOwn(banners, banner) ||
      (rank !== null && ![3, 4, 5].includes(rank)) ||
      (itemId !== null && !wishId.test(itemId)) || (name !== null && (typeof name !== 'string' || name.length > 200)) ||
      typeof time !== 'string' || !timePattern.test(time) || !Number.isFinite(Date.parse(time.replace(' ', 'T')))) {
    throw new Error('A wish has an invalid ID, banner, item, rarity or timestamp.');
  }
  const legacyOrder = row.legacyOrder;
  if (legacyId.test(id) && (!Number.isSafeInteger(legacyOrder) || legacyOrder < 0 || legacyOrder >= 60_000)) {
    throw new Error('A Paimon.moe wish has an invalid import position.');
  }
  return { id, banner, rank, time: time.replace('T', ' '), itemId, name,
    ...(legacyId.test(id) ? { legacyOrder } : {}) };
}

function rejectAmbiguousOverlap(pulls) {
  const dayRanges = new Map();
  for (const pull of pulls) {
    const day = pull.time.slice(0, 10);
    const key = pull.banner + ':' + Number(legacyId.test(pull.id));
    const [min, max] = dayRanges.get(key) ?? [day, day];
    dayRanges.set(key, [day < min ? day : min, day > max ? day : max]);
  }
  for (const banner of Object.keys(banners)) {
    const exact = dayRanges.get(banner + ':0');
    const legacy = dayRanges.get(banner + ':1');
    if (exact && legacy && exact[0] <= legacy[1] && legacy[0] <= exact[1]) {
      throw new Error('This UID has overlapping Paimon.moe and original-ID history for ' +
        banners[banner] + '. They cannot be combined safely because the export lacks original wish IDs.');
    }
  }
}

function mergePulls(before, incoming) {
  const records = new Map(before.map(row => [row.id, row]));
  let added = 0, duplicates = 0;
  for (const row of incoming) {
    const known = records.get(row.id);
    if (!known) {
      records.set(row.id, row);
      added++;
      continue;
    }
    const conflicts = ['banner', 'rank', 'itemId'].some(key =>
      known[key] !== null && row[key] !== null && known[key] !== row[key]);
    if (conflicts) throw new Error('Two records for the same UID and Wish ID disagree on banner, rarity or item.');
    records.set(row.id, { ...known, name: known.name ?? row.name,
      itemId: known.itemId ?? row.itemId, rank: known.rank ?? row.rank });
    duplicates++;
  }
  const unique = [...records.values()];
  if (unique.length > 60_000) throw new Error('Each UID supports up to 60,000 saved wishes.');
  rejectAmbiguousOverlap(unique);
  return { pulls: unique.sort([...records.keys()].some(key => legacyId.test(key)) ? byId : numericIdOrder), added, duplicates };
}

function coverageWithin(pulls, spans) {
  const byBanner = new Map(Object.keys(banners).map(banner => [banner, new Map()]));
  for (const row of pulls) {
    const index = byBanner.get(row.banner);
    index.set(row.id, index.size);
  }
  const unique = new Map();
  for (const span of spans) {
    const index = byBanner.get(span.banner);
    const first = index?.get(span.first), last = index?.get(span.last);
    if (first === undefined || last === undefined || last - first + 1 !== span.count) continue;
    const { banner, first: firstId, last: lastId, count } = span;
    unique.set(banner + ':' + firstId + ':' + lastId, { banner, first: firstId, last: lastId, count });
  }
  return [...unique.values()];
}

// Keep imported counters only while they match the stored banner snapshot.
export function validPaimonCounters(value, banner) {
  const valid = (n, limit) => Number.isSafeInteger(n) && n >= 0 && n <= limit;
  const legendary = valid(value?.legendary, banner === '302' ? 80 : 90) ? value.legendary : null;
  const rare = valid(value?.rare, 10) ? value.rare : null;
  return legendary !== null || rare !== null ? { legendary, rare } : null;
}

function paimonCountersWithin(pulls, groups) {
  const bannersByKey = new Map();
  for (const { banner, id } of pulls) {
    const span = bannersByKey.get(banner);
    if (span) { span.last = id; span.count++; }
    else bannersByKey.set(banner, { first:id, last:id, count:1 });
  }
  const snapshots = {};
  for (const [banner, span] of bannersByKey) {
    for (const group of groups) {
      const row = group?.[banner];
      if (!row || row.first !== span.first || row.last !== span.last || row.count !== span.count) continue;
      const stats = validPaimonCounters(row, banner);
      if (stats) { snapshots[banner] = { ...span, ...stats }; break; }
    }
  }
  return Object.keys(snapshots).length ? { paimonCounters:snapshots } : {};
}

export function parseWishFile(value) {
  const own = value?.format === 'leyra.wishes' && value.version === 1;
  const uigf = /^v?4\.[0-2]$/.test(value?.info?.version ?? '') && Array.isArray(value?.hk4e);
  const history = !own && !uigf && value !== null && typeof value === 'object' &&
    Object.hasOwn(value, 'uid') && Array.isArray(value.wishes);
  if (!own && !uigf && !history) {
    throw new Error('Choose a Leyra backup, Leyra Wish History JSON, Paimon.moe Settings export, or UIGF v4 file.');
  }
  const source = own ? value.accounts : uigf ? value.hk4e : [{ uid: value.uid, list: value.wishes }];
  if (!Array.isArray(source) || source.length > 100) throw new Error('Invalid account list.');
  const seen = new Set();
  return { ...empty(), accounts: source.map(account => {
    const uid = String(account?.uid ?? '');
    const rows = own ? account?.pulls : account?.list;
    if (!uidPattern.test(uid) || seen.has(uid) || !Array.isArray(rows) || rows.length > 60_000) {
      throw new Error('Each account must have a unique Genshin UID and a valid wish list.');
    }
    seen.add(uid);
    const normalized = rows.map(row => {
      if (row?.uid != null && String(row.uid) !== uid) throw new Error('A wish UID does not match its account.');
      if (own) return validPull(row, true);
      const itemId = row?.item_id;
      const item = Object.hasOwn(wishItemsById, String(itemId)) ? wishItemsById[String(itemId)] : null;
      const provided = (value, fallback) => value == null || value === '' ? fallback : value;
      return validPull({
        id: row?.id, banner: row?.gacha_type ?? row?.uigf_gacha_type,
        rank: provided(row?.rank_type, item?.[1]), time: row?.time, itemId,
        name: provided(row?.name, item?.[0]),
      });
    });
    const { pulls, duplicates } = mergePulls([], normalized);
    const coverage = own ? account.coverage ?? [] : [];
    if (!Array.isArray(coverage) || coverage.length > rows.length ||
        !coverage.every(span => span && Object.hasOwn(banners, span.banner) &&
          typeof span.first === 'string' && typeof span.last === 'string' &&
          isWishId(span.first) && isWishId(span.last) && Number.isSafeInteger(span.count) && span.count > 0)) {
      throw new Error('Invalid coverage range.');
    }
    return { uid, pulls, coverage: coverageWithin(pulls, coverage), duplicates,
      ...paimonCountersWithin(pulls, own ? [account.paimonCounters] : []) };
  }) };
}

export function mergeWishFile(existing, incoming, complete = new Set()) {
  const accounts = new Map(existing.accounts.map(account => [account.uid, account]));
  const preview = [];
  for (const account of incoming.accounts) {
    const before = accounts.get(account.uid);
    const { pulls, added, duplicates } = mergePulls(before?.pulls ?? [], account.pulls);
    const spans = [...account.coverage, ...(before?.coverage ?? [])];
    for (const banner of Object.keys(banners)) {
      if (!complete.has(account.uid + ':' + banner)) continue;
      const rows = account.pulls.filter(row => row.banner === banner);
      if (rows.length) spans.push({ banner, first: rows[0].id, last: rows.at(-1).id, count: rows.length });
    }
    const coverage = coverageWithin(pulls, spans);
    accounts.set(account.uid, { uid: account.uid, pulls, coverage,
      ...paimonCountersWithin(pulls, [account.paimonCounters, before?.paimonCounters]) });
    preview.push({ uid: account.uid, added, duplicates: duplicates + (account.duplicates ?? 0),
      previous: before?.pulls.length ?? 0, total: pulls.length });
  }
  if (accounts.size > 100) throw new Error('Up to 100 UIDs can be saved.');
  return { document: { ...empty(), accounts: [...accounts.values()] }, preview };
}

// Compare banner-local game clock fields, not page time or browser locale.
function beforeSixMonthWindow(anchor, latest) {
  const localClock = value => new Date(value.slice(0, 19).replace(' ', 'T') + 'Z');
  const end = localClock(latest), previous = localClock(anchor);
  const day = end.getUTCDate();
  const boundary = new Date(end);
  boundary.setUTCDate(1);
  boundary.setUTCMonth(boundary.getUTCMonth() - 6);
  const monthEnd = new Date(boundary);
  monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1, 0);
  boundary.setUTCDate(Math.min(day, monthEnd.getUTCDate()));
  return previous < boundary;
}
function counterStatus({ exact, recorded, anchor, latest, hardPity = Infinity }) {
  if (exact !== null) return { kind: 'exact', count: exact };
  if (recorded === null || !anchor || !latest) return { kind: 'unavailable', count: null };
  if (!recorded || !beforeSixMonthWindow(anchor.time, latest.time)) {
    return { kind: 'recorded', count: recorded };
  }
  return recorded < hardPity ? { kind: 'estimate', count: recorded } : { kind: 'unavailable', count: null };
}

export function bannerSummary(account, banner) {
  const pulls = account.pulls.filter(row => row.banner === banner);
  const index = new Map(pulls.map((row, i) => [row.id, i]));
  const lastFive = pulls.findLastIndex(row => row.rank === 5);
  const spans = account.coverage.filter(span => span.banner === banner)
    .map(span => [index.get(span.first), index.get(span.last)])
    .sort((a, b) => b[1] - a[1]);
  const latest = pulls.length - 1;
  let start = latest + 1;
  for (const [first, last] of spans) {
    if (last >= latest || (start <= latest && last >= start)) start = Math.min(start, first);
  }
  const lastUnknown = pulls.findLastIndex(row => row.rank == null);
  const recordedSince = index => index >= 0 && index > lastUnknown ? latest - index : null;
  const lastFour = pulls.findLastIndex(row => row.rank === 4);
  const recordedSinceFive = recordedSince(lastFive);
  const recordedSinceFour = recordedSince(lastFour);
  const pity = lastFive >= start ? recordedSinceFive : null;
  const sinceFour = lastFour >= start ? recordedSinceFour : null;
  const importedPity = account.paimonCounters?.[banner]?.legendary ?? null;
  const importedFour = account.paimonCounters?.[banner]?.rare ?? null;
  const hardPity = banner === '302' ? 80 : 90;
  // No recorded reset: a known-rarity history below hard pity can be shown as
  // a recorded count, but never as exact pity without the missing reset.
  const recordedWithoutFive = lastFive < 0 && lastUnknown < 0 && pulls.length > 0 && pulls.length < hardPity;
  const fiveStatus = importedPity === null && recordedWithoutFive
    ? { kind: 'recorded', count: pulls.length }
    : counterStatus({ exact: importedPity ?? pity, recorded: recordedSinceFive,
      anchor: pulls[lastFive], latest: pulls[latest], hardPity });

  return {
    pulls, lastFive: pulls[lastFive] ?? null,
    pity, sinceFour, recordedSinceFive, recordedSinceFour, importedPity, importedFour,
    fiveStatus,
    fourStatus: counterStatus({ exact: importedFour ?? sinceFour, recorded: recordedSinceFour,
      anchor: pulls[lastFour], latest: pulls[latest] }),
  };
}
