import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendar, calendarTime, eventTiming, timeLeft } from '../js/event-calendar-data.mjs';
import { mergeCalendar, parseCalendarFeed } from '../js/event-calendar-feed.mjs';

const find = id => calendar.find(entry => entry.id === id);
test('official Phase II checks the selected fixed server clock, not device/DST', () => {
  const end = find('zibai').end;
  assert.equal(new Date(calendarTime(end,'europe')).toISOString(), '2026-12-15T13:59:00.000Z');
  assert.equal(new Date(calendarTime(end,'america')).toISOString(), '2026-12-15T19:59:00.000Z');
  assert.equal(new Date(calendarTime(end,'asia')).toISOString(), '2026-12-15T06:59:00.000Z');
  assert.equal(calendarTime(end,'tw'), calendarTime(end,'asia'));
});
test('web events have a single deadline', () => {
  for (const id of ['long-night','moments']) {
    assert.equal(calendarTime(find(id).end,'europe'),calendarTime(find(id).end,'america'));
  }
});
test('events go from upcoming to live to ended; countdown never goes negative', () => {
  const item = find('ley-lines');
  const start = calendarTime(item.start, 'europe');
  const cutoff = calendarTime(item.end, 'europe') + 60000;
  assert.equal(eventTiming(item,'europe',start-1).state,'upcoming');
  assert.equal(eventTiming(item,'europe',start).state,'live');
  assert.equal(eventTiming(item,'europe',cutoff-1).state,'live');
  assert.equal(eventTiming(item,'europe',cutoff).state,'ended');
  assert.deepEqual(timeLeft(start,start+40),[0,0,0,0]);
});
test('feed skips zero dates, rejects malformed responses and never relabels Asia times', () => {
  assert.throws(() => parseCalendarFeed({banners:[]}));
  const entries = parseCalendarFeed({banners:[{id:7,name:'Character Event Wish',version:'7.3',start_time:1797380000,end_time:1797500000,
    characters:[{name:'Example',icon:'https://example.com/image.png'}]}], events:[{id:1,name:'TBD',start_time:0,end_time:0}]});
  assert.equal(entries.length,1);
  assert.equal(entries[0].artwork,'');
  assert.equal(entries[0].asiaOnly,true);
  assert.equal(calendarTime(entries[0].end,'europe'),calendarTime(entries[0].end,'asia'));
});
test('feed override is scoped to the current edition; valid future entries are added', () => {
  const remote = parseCalendarFeed({banners:[{id:242,name:'Character Event Wish',version:'7.2',start_time:1795514400,end_time:1797317999,characters:[{name:'Zibai'}]},
    {id:500,name:'Weapon Event Wish',version:'7.3',start_time:1797380000,end_time:1797500000}],
    events:[]});
  const merged = mergeCalendar(remote);
  assert.equal(merged.filter(item => item.title === 'Zibai').length,1);
  assert.equal(merged.find(item => item.feedId === 500).asiaOnly,true);
  assert.ok(merged.find(item => item.id === 'long-night'));
});

test('feed accepts event covers only from known image hosts', () => {
  const events = [
    {id: 1,name:'Photo challenge',start_time:1797380000,end_time:1797500000,
     image_url:'https://static.wikia.nocookie.net/gensin-impact/images/d/da/Frames.png/revision/latest?cb=123'},
    {id: 2,name:'Unknown image',start_time:1797380000,end_time:1797500000,
     image_url:'https://example.com/tracking.png'},
  ];
  const entries = parseCalendarFeed({banners:[],events});
  assert.equal(entries[0].cover,'https://static.wikia.nocookie.net/gensin-impact/images/d/da/Frames.png/revision/latest/scale-to-width-down/800');
  assert.equal(entries[1].cover,'');
});

test('legacy Progress links map to standalone Events with the query retained', async () => {
  globalThis.location = new URL('https://leyraindex.github.io/leyra-dev/');
  const { currentRoute, routeHref } = await import('../js/routes.mjs');
  assert.equal(routeHref('#tools/events?keep=1'),'/leyra-dev/events?keep=1');
  assert.equal(routeHref('#progress/events?keep=1'),'/leyra-dev/events?keep=1');
  assert.equal(currentRoute(new URL('https://leyraindex.github.io/leyra-dev/events?keep=1')),'#events?keep=1');
  assert.equal(routeHref('#tools'),'/leyra-dev/progress');
});
