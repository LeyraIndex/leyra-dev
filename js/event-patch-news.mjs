import { compareVersions } from './event-calendar-archive.mjs?v=20261205.archive-cards';
const sources = ['info','notices'].map(type => `https://api.ennead.cc/mihoyo/genshin/news/${type}?lang=en-us`);
const newsKey = 'leyra.events.patch-news.v1';
export const patchNewsTtl = 30 * 60 * 1000;
const fallback = [
  { title: '"Hour of Ruin" Version 7.2 Update Details', url:'https://www.hoyolab.com/article/47306125', created_at:1793746805 },
  { title: 'Version 7.2 Update Maintenance Preview', url:'https://www.hoyolab.com/article/47283828', created_at:1793589005 },
  { title: 'Version 7.3 "The World She Loves" Trailer', url:'https://genshin.hoyoverse.com/en/news/detail/167646', created_at:1796388606 },
  { title: 'Version 7.3 Event Calendar', url:'https://www.hoyolab.com/article/47665080', created_at:1796391003 },
  { title: 'Genshin Impact Version 7.3 Special Program Preview', url:'https://www.hoyolab.com/article/47629506', created_at:1796184002 },
];
function officialURL(value) {
  try {
    const u = new URL(value);
    if (u.username || u.password) return '';
    if (u.origin === 'https://www.hoyolab.com' && /^\/article\/\d+$/.test(u.pathname) ||
        u.origin === 'https://genshin.hoyoverse.com' && /^\/(?:m\/)?en\/news\/detail\/\d+$/.test(u.pathname)) return u.origin + u.pathname;
  } catch {}
  return '';
}
export function normalizeNews(rows, now = Date.now()) {
  if (!Array.isArray(rows)) return [];
  const unique = new Map();
  const titles = new Set();
  for (const row of rows.slice(0,80)) {
    const name = typeof row?.title === 'string' ? row.title.trim() : '';
    const match = /\b(?:Version\s*|V)(\d{1,2}\.\d{1,2})\b/i.exec(name);
    if (!match || name.length > 200 ||
      !/Special Program|\bTrailer\b|\bEvents? (?:Overview|Preview|Calendar)\b|Update (?:Details|Maintenance Preview)|Known Issues & Update|Event Wishes (?:Notice|Announcement)|Version Details/i.test(name) ||
      /\b(?:leaks?|rumou?rs?|giveaway|discussion room)\b/i.test(name)) continue;
    const url = officialURL(row.url);
    const date = Number.isSafeInteger(row.created_at) ? row.created_at * 1000 : 0;
    const fingerprint = name.replace(/\s*\|\s*Genshin Impact$/i,'').toLowerCase();
    if (!url || date < 1e12 || date > now + 5*60*1000 || unique.has(url) || titles.has(fingerprint)) continue;
    titles.add(fingerprint);
    unique.set(url,{ name, version:match[1], url, date });
  }
  return [...unique.values()].sort((a,b)=>b.date-a.date);
}
export function groupNews(rows,currentVersion,now) {
  const entries = normalizeNews([...(rows ?? []), ...fallback],now);
  const upcoming = entries.map(x=>x.version).filter(v=>compareVersions(v,currentVersion)>0).sort(compareVersions)[0];
  return [
    { title:'Current patch', version:currentVersion, entries:entries.filter(x=>x.version===currentVersion).slice(0,6) },
    { title:'Upcoming patch', version:upcoming, entries:entries.filter(x=>x.version===upcoming).slice(0,6) },
  ];
}
export function readPatchNews(storage, now = Date.now()) {
  try {
    const cached=JSON.parse(storage?.getItem(newsKey));
    if (cached?.savedAt <= now && now-cached.savedAt < 7*86400000 && Array.isArray(cached.rows)) return cached;
  } catch {}
  return null;
}
export async function fetchPatchNews(storage, signal, previous) {
  const results = await Promise.allSettled(sources.map(async url=>{
    const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
    if (!response.ok) throw new Error('News unavailable');
    const data=await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid news feed');
    return data.slice(0,40);
  }));
  const ok=results.filter(item=>item.status==='fulfilled');
  if (!ok.length) throw new Error('News sources unavailable');
  const raw=ok.flatMap(item=>item.value).concat(previous?.rows ?? []).slice(0,80);
  const indexed=normalizeNews(raw).map(({name,url,date})=>({ title:name,url,created_at:date/1000 }));
  const snapshot={rows:indexed,savedAt:Date.now()};
  try { storage?.setItem(newsKey,JSON.stringify(snapshot)); } catch {}
  return snapshot;
}
