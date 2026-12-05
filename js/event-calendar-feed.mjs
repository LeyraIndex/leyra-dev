import { calendar, calendarTime, eventTiming, isTemperCycle, temperCover } from './event-calendar-data.mjs?v=20261205.reward-event-art';
export const feedURL = 'https://api.ennead.cc/mihoyo/genshin/calendar?lang=en-us';
export const refreshMs = 30 * 60 * 1000;
const maxAge = 48 * 60 * 60 * 1000;
const cacheKey = 'leyra.events.feed.v1';
const isStamp = value => Number.isSafeInteger(value) && value >= 1e9 && value < 3e9;
const plain = (value, limit = 105) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
const news = 'https://www.hoyolab.com/official/2/news';

// The official key art is reused across editions of this TCG series.
const forgeRealmCover = new URL('../assets/event-art/forge-realm.jpg', import.meta.url).href;
function eventCoverURL(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    if (url.origin === 'https://sdk.hoyoverse.com' && /^\/upload\/ann\/[\w/.-]+\.(?:png|webp|jpe?g)$/i.test(url.pathname))
      return url.origin + url.pathname;
    if (url.origin === 'https://static.wikia.nocookie.net' && /^\/gensin-impact\/images\/[\w/%.-]+\.(?:png|webp|jpe?g)(?:\/revision\/latest)?$/i.test(url.pathname))
      return url.origin + url.pathname.replace(/\/revision\/latest$/, '') + '/revision/latest/scale-to-width-down/800';
  } catch { /* Missing or invalid image URL. */ }
  return '';
}

function iconURL(value) {
  try {
    const url = new URL(value);
    return url.origin === 'https://act-webstatic.hoyoverse.com' && /^\/hk4e\/e20200928calculate\/item_icon\/[\w/.-]+\.png$/.test(url.pathname)
      ? url.origin + url.pathname : '';
  } catch { return ''; }
}

function wishRoster(rows, idPattern) {
  if (!Array.isArray(rows)) return [];
  return rows.slice(0,16).flatMap(row => {
    const name = plain(row?.name,55);
    if (!name) return [];
    const key = String(row.id ?? '');
    const id = idPattern.test(key) ? key : '';
    const rarity = [4,5].includes(Number(row.rarity)) ? Number(row.rarity) : 0;
    return [{ name, id, rarity, icon:iconURL(row.icon) }];
  }).sort((a,b) => b.rarity - a.rarity);
}
export const wishCharacterRoster = rows => wishRoster(rows, /^100\d{5}$/);
export const wishWeaponRoster = rows => wishRoster(rows, /^1[1-5]\d{3}$/);
export function parseCalendarFeed(payload) {
  if (!Array.isArray(payload?.banners) || !Array.isArray(payload?.events)) throw new Error('Invalid calendar response');
  const results = [];
  for (const [kind, rows] of [['banner',payload.banners], ['event',payload.events]]) {
    for (const row of rows.slice(0, 100)) {
      if (!row || !Number.isSafeInteger(row.id) || !isStamp(row.start_time) || !isStamp(row.end_time) ||
        row.end_time <= row.start_time || row.end_time - row.start_time > 100 * 86400) continue;
      const name = plain(row.name);
      const trial = /^[“"‘']?(?:test run|character trials?)[”"’']?(?:\s*(?:$|[:–—-])|\s+(?:character trial|event)\b)/i.test(name);
      if (!name || (kind === 'event' && trial) || (kind === 'banner' && !/wish/i.test(name))) continue;
      const version = /^\d{1,2}\.\d{1,2}$/.test(row.version ?? '') ? row.version : '';
      const character = kind === 'banner' && /^character event wish/i.test(name);
      const participants = [...(Array.isArray(row.characters) ? row.characters.slice(0, 16) : []),
        ...(Array.isArray(row.weapons) ? row.weapons.slice(0, 16) : [])].filter(p => plain(p?.name));
      const roster = kind === 'banner' ? wishCharacterRoster(row.characters) : [];
      const lead = roster[0] ?? participants[0];
      const recurring = kind === 'event' && isTemperCycle(name) ? 'temper-thyself' : null;
      const title = recurring ? 'To Temper Thyself and Journey Far' : character && lead ? plain(lead.name) : name;
      const artwork = (character || kind === 'banner' && /^weapon/i.test(name)) ? iconURL(lead?.icon) : '';
      results.push({ id: kind + '-feed-' + row.id, feedId: row.id, kind, title, version, name, recurring,
        tag: character ? 'Character wish' : kind === 'banner' ? (/^weapon/.test(name.toLowerCase()) ? 'Weapon wish' : 'Chronicled Wish') : 'In-game',
        characters: roster,
        weapons: kind === 'banner' ? wishWeaponRoster(row.weapons) : [],
        featured: participants.slice(character ? 1 : 0, character ? 7 : 6).map(p => plain(p.name)),
        start: new Date(row.start_time*1000).toISOString(),
        end: new Date((row.end_time+1)*1000).toISOString(),
        tone: character ? 'gold' : kind === 'banner' ? 'rose' : 'blue', source: news, artwork, cover: kind === 'event' ? (recurring ? temperCover : (/^The Forge Realm['’]s Temper(?::|$)/i.test(name) ? forgeRealmCover : eventCoverURL(row.image_url))) : eventCoverURL(row.image_url ?? row.banner), asiaOnly: true });
    }
  }
  if (!results.length) throw new Error('No dated calendar entries');
  return results;
}

export function calendarVisibleOnServer(entry, server) {
  return !entry.asiaOnly || server === 'asia';
}

export function mergeCalendar(remote) {
  // Retain independently checked dates and supplementary web events. An
  // unconfirmed feed time must not masquerade as an EU/America deadline.
  const normalizeTitle = title => (title ?? '').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const eventKey = item => item.kind + ':' + item.feedId;
  const matches = (entry, feed) => {
    if (entry.kind !== feed.kind) return false;
    const prefix = normalizeTitle(entry.feedTitle);
    const label = normalizeTitle(feed.name || feed.title);
    const sameName = prefix && (label === prefix || label.startsWith(prefix + ' '));
    if (!(entry.feedId && eventKey(entry) === eventKey(feed)) && !sameName) return false;
    const baseline = calendarTime(entry.end ?? '2026-12-16T00:00', 'asia');
    return Math.abs(calendarTime(feed.end, 'asia') - baseline) < 2 * 86400000;
  };
  return [
    ...calendar,
    ...remote.filter(item => !calendar.some(entry => matches(entry, item))),
  ].map(item => {
    const match = (item.feedId || item.feedTitle) && remote.find(feed => matches(item, feed));
    return match ? { ...item, artwork: item.artwork || match.artwork, cover: item.cover || match.cover,
      characters: item.characters?.length ? item.characters : match.characters,
      weapons: item.weapons?.length ? item.weapons : match.weapons } : item;
  });
}
// A recurring card persists between seasons; a feed-only season still obeys
// the existing server visibility rule instead of borrowing another server's time.
export function calendarEntriesForServer(remote, server, now) {
  const entries = mergeCalendar(remote).map(entry => ({ entry, timing:eventTiming(entry, server, now) }));
  const temper = entries.filter(({entry}) => entry.recurring === 'temper-thyself');
  const confirmed = temper.find(({entry}) => entry.id === 'temper-thyself');
  const visible = temper.filter(({entry}) => calendarVisibleOnServer(entry,server));
  const active = visible.find(item => item.timing.state === 'live');
  const next = visible.filter(item => item.timing.state === 'upcoming').sort((a,b)=>a.timing.target-b.timing.target)[0];
  const waiting = confirmed && { entry:confirmed.entry, timing:{state:'waiting',target:null} };
  return entries.filter(({entry}) => entry.recurring !== 'temper-thyself').concat(active ?? next ?? waiting ?? []);
}
export function readCalendarCache(storage, now = Date.now()) {
  try {
    const cached = JSON.parse(storage.getItem(cacheKey));
    if (cached?.savedAt <= now && now - cached.savedAt < maxAge) {
      return { cachedAt: cached.savedAt, entries: parseCalendarFeed(cached.payload) };
    }
  } catch { /* Optional, untrusted cache. */ }
  return null;
}
export async function fetchCalendar(storage, signal) {
  const response = await fetch(feedURL, { signal, credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' });
  if (!response.ok) throw new Error('Calendar unavailable');
  const payload = await response.json();
  const entries = parseCalendarFeed(payload);
  const cachedAt = Date.now();
  try { storage?.setItem(cacheKey, JSON.stringify({ savedAt: cachedAt, payload })); } catch {}
  return { entries, cachedAt };
}
