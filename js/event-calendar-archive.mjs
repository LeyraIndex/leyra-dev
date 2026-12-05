import { calendar, eventTiming } from './event-calendar-data.mjs?v=20261205.event-gallery';
const phase70 = 'https://genshin.hoyoverse.com/en/news/detail/165904';
const phase71 = 'https://genshin.hoyoverse.com/en/news/detail/166666';
const article = id => 'https://www.hoyolab.com/article/' + id;

// A dated selection of past limited-time events, not an exhaustive catalog.
const archived = {
  '7.1': { title: 'A Rekviem for the Underworld', entries: [
    ['Tabletop Troupe: A Gathering on Adventure’s Eve', 'Sep 23 – Nov 3, 2026', article(46771528)],
    ['The Godforsaken Frostlands', 'Ended Nov 3, 2026', phase71, 'Limited-time exploration rewards'],
    ['Starlit Gala', 'Oct 1 – Nov 3, 2026', article(47163124), 'Miliastra Wonderland web event'],
    ['Overflowing Favor', 'Oct 26 – Nov 2, 2026', article(47058278), 'Double Artifact rewards'],
    ['Predictive Victory Dynamics', 'Oct 12–20, 2026', article(47031716)],
    ['Anniversary Memories Album', 'Sep 28 – Oct 18, 2026', article(46863658), 'Web event'],
    ['Resplendent Starlight', 'Oct 1–19, 2026', article(46771533), 'Daily login event'],
  ] },
  '7.0': { title: 'Everwinter Without Mercy', entries: [
    ['Everwinter Without Mercy', 'Ended Sep 22, 2026', phase70, 'Limited-time Archon Quest rewards'],
    ['Overflowing Abundance', 'Sep 14–21, 2026', phase70, 'Double Talent and weapon material rewards'],
    ['Trial of the Bastion', 'Sep 7–17, 2026', phase70],
    ['Great Expeditionist Challenge', 'Aug 28 – Sep 14, 2026', phase70],
    ['Version 7.0 Discord Quest', 'Aug 12–19, 2026', 'https://genshin.hoyoverse.com/en/news/detail/165669', 'Participation period'],
    ['Miliastra Wonderland Stage Creation Guide', 'Aug 14 – Sep 20, 2026', article(46285173), 'Submission period'],
  ] },
};
export const compareVersions = (a,b) => {
  const [majorA,minorA] = a.split('.').map(Number);
  const [majorB,minorB] = b.split('.').map(Number);
  return majorA - majorB || minorA - minorB;
};
export function buildArchives(currentVersion, now, server, regionDate) {
  const date = event => regionDate(eventTiming(event, server, now).target);
  const archived72 = calendar.filter(item => item.kind === 'event' && item.end &&
    eventTiming(item, server, now).state === 'ended').map(item =>
    [item.title, 'Ended ' + date(item), item.source, item.subtitle]);
  const all = { ...archived, '7.2': { title: 'Hour of Ruin', entries: archived72 } };
  const [major, minor] = currentVersion.split('.').map(Number);
  return Object.keys(all).filter(version => {
    const [m,n] = version.split('.').map(Number);
    return compareVersions(version,currentVersion) < 0 && (m === major ? minor-n <= 2 :
      // Crossing to a new major is unusual. Only accept latest available
      // previous-major entries in that window, never fill with distant patches.
      m === major-1 && minor <= 1 && n >= Math.max(...Object.keys(all).filter(x=>x.startsWith(m+'.')).map(x=>Number(x.split('.')[1]))) - (1-minor));
  }).sort((a,b)=>compareVersions(b,a)).slice(0,2).map(version=>({version,...all[version]}));
}
