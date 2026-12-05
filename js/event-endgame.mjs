import { calendarTime } from './event-calendar-data.mjs?v=20261205.wish-weapons';
import { calendarVisibleOnServer } from './event-calendar-feed.mjs?v=20261205.wish-weapons';

const patchNotice = 'https://genshin.hoyoverse.com/en/news/detail/167187';
const stygianNotice = 'https://www.hoyolab.com/article/47375132';
export const endgameModes = [
  { id:'abyss', title:'Spiral Abyss', tone:'blue', icon:'ranking', summary:'Build two teams and take on the Abyssal Moon Spire.', notice:patchNotice },
  { id:'theater', title:'Imaginarium Theater', tone:'mint', icon:'nav-book', summary:'Build a cast around the season’s featured elements.', notice:patchNotice },
  { id:'stygian', title:'Stygian Onslaught', tone:'rose', icon:'sword', summary:'Face three timed encounters across six difficulty levels.', notice:stygianNotice },
];

export function endgameMode(entry) {
  if (entry?.kind !== 'event') return null;
  if (entry.id === 'stygian') return 'stygian';
  const title = entry.title?.trim() ?? '';
  return endgameModes.find(mode => new RegExp('^' + mode.title + '(?:$|\\s*[:–—-]|\\s+(?:season|phase)\\b)', 'i').test(title))?.id ?? null;
}

function endgameFallback(mode, server, now) {
  if (mode === 'abyss' && now < calendarTime('2026-12-17T00:00',server)) {
    return { label:'Next confirmed reset', date:'2026-12-16', next:calendarTime('2026-12-17T00:00',server) };
  }
  if (mode === 'theater' && now >= calendarTime('2026-12-01T00:00',server) &&
      now < calendarTime('2027-01-01T00:00',server)) {
    return { label:'December season started', date:'2026-12-01', next:calendarTime('2027-01-01T00:00',server) };
  }
  return { label:'Next rotation not confirmed' };
}

export function endgameSchedule(entries, server, now) {
  return endgameModes.map(mode => {
    const visible = entries.filter(({entry, timing}) => endgameMode(entry) === mode.id &&
      calendarVisibleOnServer(entry, server) && Number.isFinite(timing.target) &&
      ['live','upcoming'].includes(timing.state));
    const pick = state => visible.filter(({timing}) => timing.state === state)
      .sort((a,b) => a.timing.target - b.timing.target)[0];
    const current = pick('live') ?? pick('upcoming');
    return current ? { ...mode, ...current } : { ...mode, fallback:endgameFallback(mode.id,server,now) };
  });
}
