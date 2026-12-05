import { calendarTime, servers } from './event-calendar-data.mjs?v=20261205.recurring-rewards';
import { calendarVisibleOnServer } from './event-calendar-feed.mjs?v=20261205.recurring-rewards';

const abyssGuide = 'https://wiki.hoyolab.com/pc/genshin/entry/5669';
const theaterGuide = 'https://wiki.hoyolab.com/pc/genshin/entry/5832';
const stygianNotice = 'https://www.hoyolab.com/article/47375132';
export const endgameModes = [
  { id:'abyss', title:'Spiral Abyss', tone:'blue', icon:'ranking', resetDay:16, summary:'Build two teams and take on the Abyssal Moon Spire.', notice:abyssGuide },
  { id:'theater', title:'Imaginarium Theater', tone:'mint', icon:'nav-book', resetDay:1, summary:'Build a cast around the season’s featured elements.', notice:theaterGuide },
  { id:'stygian', title:'Stygian Onslaught', tone:'rose', icon:'sword', summary:'Face three timed encounters across six difficulty levels.', notice:stygianNotice },
];

export function endgameMode(entry) {
  if (entry?.kind !== 'event') return null;
  if (entry.id === 'stygian') return 'stygian';
  const title = entry.title?.trim() ?? '';
  return endgameModes.find(mode => new RegExp('^' + mode.title + '(?:$|\\s*[:–—-]|\\s+(?:season|phase)\\b)', 'i').test(title))?.id ?? null;
}

// The recurring in-game reset is 04:00 on the selected server’s fixed clock.
function nextMonthlyReset(day, server, now) {
  const local = new Date(now + (servers[server] ?? servers.europe).offset * 3600000);
  const stamp = month => {
    const date = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + month, day, 4));
    return calendarTime(date.toISOString().slice(0,16), server);
  };
  const current = stamp(0);
  return now < current ? current : stamp(1);
}

export function endgameSchedule(entries, server, now) {
  return endgameModes.map(mode => {
    if (mode.resetDay) {
      return { ...mode, timing:{ state:'live', target:nextMonthlyReset(mode.resetDay,server,now), label:'Resets in' } };
    }
    const visible = entries.filter(({entry, timing}) => endgameMode(entry) === mode.id &&
      calendarVisibleOnServer(entry, server) && Number.isFinite(timing.target) &&
      ['live','upcoming'].includes(timing.state));
    const pick = state => visible.filter(({timing}) => timing.state === state)
      .sort((a,b) => a.timing.target - b.timing.target)[0];
    const current = pick('live') ?? pick('upcoming');
    return current ? { ...mode, ...current } : { ...mode, fallback:{label:'Next rotation not confirmed'} };
  });
}
