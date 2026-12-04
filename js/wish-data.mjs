export const wishKey = 'leyra.wish-counter.v1';
export const maxWishFileBytes = 8 * 1024 * 1024;
export const banners = {
  '301': 'Character Event',
  '302': 'Weapon Event',
  '200': 'Standard',
  '500': 'Chronicled',
  '100': 'Beginner',
};
export const bannerOrder = ['301', '302', '200', '500', '100'];
const empty = () => ({ format: 'leyra.wishes', version: 1, accounts: [] });
const uidPattern = /^[1-9]\d{8,9}$/;
const wishId = /^[1-9]\d{0,19}$/;
const timePattern = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})?$/;
const byId = (a, b) => a.id.length - b.id.length || (a.id < b.id ? -1 : Number(a.id > b.id));
const bannerKey = value => String(value) === '400' ? '301' : String(value);

function validPull(row) {
  const { id, time } = row ?? {};
  const banner = bannerKey(row?.banner);
  const rank = row?.rank == null || row.rank === '' ? null : Number(row.rank);
  const itemId = row?.itemId == null || row.itemId === '' ? null : String(row.itemId);
  const name = row?.name == null || row.name === '' ? null : row.name;
  if (typeof id !== 'string' || !wishId.test(id) || !Object.hasOwn(banners, banner) ||
      (rank !== null && ![3, 4, 5].includes(rank)) ||
      (itemId !== null && !wishId.test(itemId)) || (name !== null && (typeof name !== 'string' || name.length > 200)) ||
      typeof time !== 'string' || !timePattern.test(time) || !Number.isFinite(Date.parse(time.replace(' ', 'T')))) {
    throw new Error('A wish has an invalid ID, banner, item, rarity or timestamp.');
  }
  return { id, banner, rank, time: time.replace('T', ' '), itemId, name };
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
  return { pulls: [...records.values()].sort(byId), added, duplicates };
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

export function parseWishFile(value) {
  const own = value?.format === 'leyra.wishes' && value.version === 1;
  const uigf = /^v?4\.[0-2]$/.test(value?.info?.version ?? '') && Array.isArray(value?.hk4e);
  if (!own && !uigf) throw new Error('Choose a Leyra Wish Counter v1 or UIGF v4 JSON file.');
  const source = own ? value.accounts : value.hk4e;
  if (!Array.isArray(source) || source.length > 100) throw new Error('Invalid account list.');
  const seen = new Set();
  return { ...empty(), accounts: source.map(account => {
    const uid = String(account?.uid ?? '');
    const rows = own ? account?.pulls : account?.list;
    if (!uidPattern.test(uid) || seen.has(uid) || !Array.isArray(rows) || rows.length > 60_000) {
      throw new Error('Each account must have a unique Genshin UID and a valid wish list.');
    }
    seen.add(uid);
    const normalized = rows.map(row => validPull(own ? row : {
      id: row?.id, banner: row?.gacha_type ?? row?.uigf_gacha_type,
      rank: row?.rank_type, time: row?.time, itemId: row?.item_id, name: row?.name,
    }));
    const { pulls, duplicates } = mergePulls([], normalized);
    const coverage = own ? account.coverage ?? [] : [];
    if (!Array.isArray(coverage) || coverage.length > rows.length ||
        !coverage.every(span => span && Object.hasOwn(banners, span.banner) &&
          typeof span.first === 'string' && typeof span.last === 'string' &&
          wishId.test(span.first) && wishId.test(span.last) && Number.isSafeInteger(span.count) && span.count > 0)) {
      throw new Error('Invalid coverage range.');
    }
    return { uid, pulls, coverage: coverageWithin(pulls, coverage), duplicates };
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
    accounts.set(account.uid, { uid: account.uid, pulls, coverage });
    preview.push({ uid: account.uid, added, duplicates: duplicates + (account.duplicates ?? 0),
      previous: before?.pulls.length ?? 0, total: pulls.length });
  }
  return { document: { ...empty(), accounts: [...accounts.values()] }, preview };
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
  const pity = lastFive >= start && lastFive >= 0 && pulls.slice(lastFive + 1).every(row => row.rank !== null)
    ? latest - lastFive : null;
  return { pulls, lastFive: pulls[lastFive] ?? null, pity };
}

export function loadWishes(storage = localStorage) {
  const revision = storage.getItem(wishKey);
  const document = revision === null ? empty() : parseWishFile(JSON.parse(revision));
  return { revision, document };
}

export async function saveWishes(revision, document, storage = localStorage, locks = navigator.locks) {
  const save = () => {
    if (storage.getItem(wishKey) !== revision) throw new Error('Wish data changed in another tab. Reopen the import to review the latest data.');
    parseWishFile(document);
    const raw = JSON.stringify(document);
    if (new TextEncoder().encode(raw).length > maxWishFileBytes) throw new Error('This backup exceeds the supported file size.');
    try { storage.setItem(wishKey, raw); }
    catch { throw new Error('The browser could not save this import. Existing wishes are still available.'); }
    return raw;
  };
  return locks ? locks.request(wishKey, save) : save();
}
