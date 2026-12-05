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

test('Endgame shows exact verified Stygian timing and confirmed dates without inventing hours', () => {
  const now=Date.parse('2026-12-05T05:00Z');
  const stygian=calendar.find(x=>x.id==='stygian');
  const current=endgameSchedule([{entry:stygian,timing:eventTiming(stygian,'europe',now)}],'europe',now);
  assert.equal(current[0].fallback.date,'2026-12-16');
  assert.equal(current[0].timing,undefined);
  assert.equal(current[1].fallback.date,'2026-12-01');
  assert.equal(current[2].timing.target,Date.parse('2026-12-15T03:00Z'));
  const january=endgameSchedule([],'europe',Date.parse('2027-01-03T05:00Z'));
  assert.ok(january.every(x=>x.fallback.label==='Next rotation not confirmed'));
});

test('A source that only confirms Asia never sets another server’s Endgame timer', () => {
  const now=Date.parse('2026-12-05T05:00Z');
  const remote={entry:{kind:'event',title:'Spiral Abyss',asiaOnly:true},timing:{state:'live',target:now+1}};
  assert.equal(endgameSchedule([remote],'europe',now)[0].timing,undefined);
  assert.equal(endgameSchedule([remote],'asia',now)[0].timing.target,now+1);
});
