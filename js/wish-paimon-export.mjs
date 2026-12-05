import { paimonItems, paimonWindows } from './wish-paimon-compat.mjs?v=20261205.paimon-export';
import { wishItemsById } from './wish-items.mjs?v=20261205.wish-item-ids';
import { uidRegion } from './regions.mjs';

const pools = {100:'beginners',200:'standard',301:'character-event',302:'weapon-event',500:'chronicled'};
const servers = {america:['America',-5],europe:['Europe',1],asia:['Asia',8],
  'tw-hk-mo':['Asia',8],china:['China',8],'china-bilibili':['China',8]};
const itemKey = value => String(value ?? '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const items = new Map();
for (const item of paimonItems) {
  for (const key of new Set([itemKey(item[1]), itemKey(item[2])])) {
    if (!key) continue;
    items.set(key, items.has(key) && items.get(key)!==item ? null : item);
  }
}
const hour = 3600000;
const wallStamp = time => Date.parse(time.replace(' ','T') + 'Z');
const toLocalTime = (time, hours) => {
  if (typeof time !== 'string') return '';
  const tick = /(?:Z|[+-]\d{2}:\d{2})$/.test(time) ?
    Date.parse(time.replace(' ','T')) + hours*hour : wallStamp(time);
  return Number.isFinite(tick) ? new Date(tick).toISOString().slice(0,19).replace('T',' ') : '';
};
const rangeCache = new Map();
function intervals(banner, hours) {
  const cacheKey = banner+':'+hours;
  if (!rangeCache.has(cacheKey)) {
    const ranges = (paimonWindows[banner] ?? []).map(([start,end,flags])=>[
      wallStamp(start)-(flags&1 ? 8-hours : 0)*hour,
      wallStamp(end)-(flags&2 ? 8-hours : 0)*hour,
    ]).sort((a,b)=>a[0]-b[0]);
    const merged = [];
    for (const range of ranges) {
      const current = merged.at(-1);
      if (current && range[0] <= current[1]) current[1] = Math.max(current[1], range[1]);
      else merged.push(range);
    }
    rangeCache.set(cacheKey,merged);
  }
  return rangeCache.get(cacheKey);
}
function inBanner(banner, time, hours) {
  const ranges = intervals(banner,hours), tick = wallStamp(time);
  let left = 0, right = ranges.length;
  while (left < right) {
    const mid = (left+right)>>>1;
    if (ranges[mid][0] <= tick) left = mid+1;
    else right = mid;
  }
  return left > 0 && tick < ranges[left-1][1];
}

const ordinary = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const accountKey = /^account([2-9]|[1-9]\d+)$/;
const recognizesBackup = key => /^(?:accounts|converted|update-time|(?:account\d+-)?(?:wish-uid|wish-counter-(?:character-event|weapon-event|standard|chronicled|beginners)|server|achievements(?:$|-)|todo(?:$|-)|collectables(?:$|-)))/.test(key);

// Paimon.moe restores the entire browser save on import. Do not edit any existing key
// other than extending its account list; exported UIDs always go into new accounts.
export function readPaimonBase(value) {
  if (!ordinary(value) || !Object.keys(value).some(recognizesBackup) ||
      value.format === 'leyra.wishes' || Object.hasOwn(value,'hk4e') ||
      Object.keys(value).some(key=>['__proto__','constructor','prototype'].includes(key))) {
    throw new Error('Choose a backup from Paimon.moe Settings → Export & Import Data.');
  }
  const names = value.accounts == null || value.accounts === '' ? [] :
    typeof value.accounts === 'string' ? value.accounts.split(',') : null;
  if (!names || names.some(name=>!accountKey.test(name) || !Number.isSafeInteger(Number(name.slice(7)))) ||
      new Set(names).size !== names.length) {
    throw new Error('The Paimon.moe backup has an invalid account list. It was not changed.');
  }
  return {value, names};
}

export function buildPaimonWishExport(accounts, base = null) {
  const parsed = base === null ? {value:{},names:[]} : readPaimonBase(base);
  const output = {...parsed.value};
  const names = [...parsed.names];
  let maxAccount = 1;
  for (const key of [...Object.keys(output), ...names]) {
    const found = /^account(\d+)(?:-|$)/.exec(key);
    if (!found) continue;
    const n = Number(found[1]);
    if (!Number.isSafeInteger(n) || n > Number.MAX_SAFE_INTEGER-1000) throw new Error('The Paimon.moe account numbers are invalid.');
    maxAccount = Math.max(maxAccount,n);
  }
  const reports = [];
  let total = 0;
  let skipped = 0;
  for (const account of accounts) {
    const region = uidRegion(account.uid);
    const server = Object.hasOwn(servers,region) ? servers[region] : null;
    const report = {uid:account.uid, included:0, items:0, dates:0, server:0, slot:null};
    const bannerRows = new Map();
    for (const [sequence,pull] of account.pulls.entries()) {
      if (!server) { report.server++; continue; }
      const canonical = Object.hasOwn(wishItemsById,String(pull.itemId)) ? wishItemsById[String(pull.itemId)] : null;
      const item = items.get(itemKey(canonical?.[0] ?? pull.name));
      const knownRank = canonical?.[1] ?? pull.rank;
      if (!item || (knownRank != null && item[3] !== knownRank)) { report.items++; continue; }
      const time = toLocalTime(pull.time,server[1]);
      if (!time || !inBanner(pull.banner,time,server[1])) { report.dates++; continue; }
      if (!bannerRows.has(pull.banner)) bannerRows.set(pull.banner,[]);
      bannerRows.get(pull.banner).push({type:item[0],id:item[1],time,rank:item[3],sequence});
      report.included++;
    }
    if (report.included) {
      const main = base===null && reports.every(row=>!row.slot);
      const slot = main ? 'main' : 'account'+(++maxAccount);
      const prefix = main ? '' : slot+'-';
      if (!main) names.push(slot);
      report.slot = main ? 'Main' : 'Account '+maxAccount;
      output[prefix+'wish-uid'] = account.uid;
      output[prefix+'server'] = server[0];
      for (const [banner,rows] of bannerRows) {
        rows.sort((a,b)=>a.time.localeCompare(b.time)||a.sequence-b.sequence);
        let legendary=0, rare=0;
        const pulls=rows.map(({type,id,time,rank})=>{
          legendary++; rare++;
          const pity = rank===5 ? legendary : rank===4 ? rare : 1;
          if(rank===5)legendary=0;
          if(rank===4)rare=0;
          return {type,id,time,pity};
        });
        // Do not guess missing history. These counters describe the included rows only.
        output[prefix+'wish-counter-'+pools[banner]]={total:rows.length,legendary,rare,pulls};
      }
    }
    reports.push(report);
    total += report.included;
    skipped += report.items + report.dates + report.server;
  }
  if (names.length && total) output.accounts = names.join(',');
  return {document:output,total,skipped,reports};
}

const leyraBackupKey = 'leyra-wish-backup';
async function wishProjectionFingerprint(document) {
  const keys = Object.keys(document).filter(key =>
    /^(?:accounts|(?:account\d+-)?(?:wish-uid|server|wish-counter-(?:beginners|standard|character-event|weapon-event|chronicled)))$/.test(key)
  ).sort();
  const bytes = new TextEncoder().encode(JSON.stringify(keys.map(key => [key, document[key]])));
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function buildLeyraWishExport(snapshot, base = null) {
  const result = buildPaimonWishExport(snapshot.accounts, base);
  result.document[leyraBackupKey] = {
    snapshot,
    fingerprint: await wishProjectionFingerprint(result.document),
  };
  return result;
}

export async function readLeyraWishSnapshot(document) {
  const extension = document?.[leyraBackupKey];
  if (extension?.snapshot?.format !== 'leyra.wishes' || extension.snapshot.version !== 1 ||
      !/^[0-9a-f]{64}$/.test(extension.fingerprint ?? '')) return null;
  // A later Paimon.moe export may retain this key after the wish history has changed.
  // Never silently restore the stale embedded Leyra snapshot in that case.
  return extension.fingerprint === await wishProjectionFingerprint(document) ? extension.snapshot : null;
}
