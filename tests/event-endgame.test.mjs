import test from 'node:test';
import assert from 'node:assert/strict';
import { endgameMode, endgameSchedule } from '../js/event-endgame.mjs';
import { calendar, eventTiming } from '../js/event-calendar-data.mjs';

test('Endgame recognizes the three modes, not similarly titled unrelated events', () => {
  for (const [title,id] of [['Spiral Abyss','abyss'],['Imaginarium Theater: December','theater'],['Stygian Onslaught Phase 1','stygian']]) {
    assert.equal(endgameMode({kind:'event',title}),id);
    assert.equal(endgameMode({kind:'banner',title}),null);
  }
  assert.equal(endgameMode({kind:'event',title:'Imaginarium Theater guide'}),null);
  assert.equal(endgameMode({kind:'event',title:'Complete Spiral Abyss'}),null);
});

const ts = Date.parse;
const mode = (id,server,stamp) => endgameSchedule([],server,ts(stamp)).find(x=>x.id===id);

test('Monthly reset uses 04:00 server time and rolls at the exact boundary', () => {
  for (const [server, abyss, theater] of [
    ['europe','2026-12-16T03:00Z','2027-01-01T03:00Z'],
    ['america','2026-12-16T09:00Z','2027-01-01T09:00Z'],
    ['asia','2026-12-15T20:00Z','2026-12-31T20:00Z'],
    ['tw','2026-12-15T20:00Z','2026-12-31T20:00Z'],
  ]) {
    assert.equal(mode('abyss',server,'2026-12-05T05:00Z').timing.target,ts(abyss));
    assert.equal(mode('theater',server,'2026-12-05T05:00Z').timing.target,ts(theater));
  }
  assert.equal(mode('theater','asia','2026-12-31T19:59:59Z').timing.target,ts('2026-12-31T20:00Z'));
  assert.equal(mode('theater','asia','2026-12-31T20:00Z').timing.target,ts('2027-01-31T20:00Z'));
  assert.equal(mode('abyss','europe','2026-12-16T03:00Z').timing.target,ts('2027-01-16T03:00Z'));
  assert.equal(mode('theater','europe','2028-02-29T21:00Z').timing.target,ts('2028-03-01T03:00Z'));
});

test('Stygian retains its verified rotating schedule, separate from monthly resets', () => {
  const now=ts('2026-12-05T05:00Z');
  const stygian=calendar.find(x=>x.id==='stygian');
  const current=endgameSchedule([{entry:stygian,timing:eventTiming(stygian,'europe',now)}],'europe',now);
  assert.equal(current[2].timing.target,ts('2026-12-15T03:00Z'));
  assert.equal(mode('stygian','europe','2027-01-03T05:00Z').fallback.label,'Next rotation not confirmed');
  const remote={entry:{kind:'event',title:'Stygian Onslaught: Imported',asiaOnly:true},timing:{state:'live',target:now+1}};
  assert.equal(endgameSchedule([remote],'europe',now)[2].timing,undefined);
  assert.equal(endgameSchedule([remote],'asia',now)[2].timing.target,now+1);
});
