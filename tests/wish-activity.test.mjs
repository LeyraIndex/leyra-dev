import test from 'node:test';
import assert from 'node:assert/strict';
import { collectWishActivity, emptyWishActivity, wishActivityPeriod } from '../js/wish-activity.mjs';
import { wishItemPosition } from '../js/wish-item-icons.mjs';

const day = 86_400_000;
const latest = Date.UTC(2026, 11, 5);
const pull = (age, banner = '301') => ({ time: new Date(latest - age * day).toISOString(), banner });
const ranges = age => collectWishActivity([pull(age), pull(0)]).ranges.map(({ label }) => label);
test('offers up to the first range that covers the oldest pull', () => {
  assert.deepEqual(ranges(0), ['1 week']);
  assert.deepEqual(ranges(6), ['1 week']);
  assert.deepEqual(ranges(7), ['1 week','1 month']);
  assert.deepEqual(ranges(27), ['1 week','1 month']);
  assert.deepEqual(ranges(28), ['1 week','1 month','3 months']);
  assert.deepEqual(ranges(30), ['1 week','1 month','3 months']);
  assert.equal(ranges(31).at(-1), '3 months');
  assert.equal(ranges(157).at(-1), '6 months');
  assert.equal(ranges(180).at(-1), '1 year');
  assert.equal(ranges(350).at(-1), '1 year');
  assert.equal(ranges(365).at(-1), '1 year');
  assert.equal(ranges(400).at(-1), '2 years');
  assert.equal(ranges(1500).at(-1), '5 years');
  assert.equal(ranges(2360).at(-1), '7 years');
  assert.equal(collectWishActivity([]), null);
});
test('half-year or fallback defaults, weekly and long charts cover only the selected range', () => {
  const activity = collectWishActivity([pull(0,'100'), pull(1), pull(6), pull(8), pull(350), pull(400)]);
  assert.equal(wishActivityPeriod(activity).range.id, '6m');
  assert.equal(wishActivityPeriod(activity, '7d').buckets.length, 7);
  assert.equal(wishActivityPeriod(activity, '7d').total, 3);
  assert.equal(wishActivityPeriod(activity, '1m').total, 4);
  assert.equal(wishActivityPeriod(activity, '12m').total, 5);
  assert.equal(wishActivityPeriod(activity, '24m').total, 6);
  assert.equal(wishActivityPeriod(collectWishActivity([pull(0), pull(350)]), '24m').range.id, '6m');
  assert.equal(wishActivityPeriod(collectWishActivity([pull(0), pull(5)]), '24m').range.id, '7d');
});
test('calendar ranges clamp month ends and preserve adjacent bucket boundaries', () => {
  const activity = collectWishActivity(['2024-02-29','2025-02-28','2025-03-31'].map(time => ({time})));
  assert.equal(activity.ranges.find(x => x.id === '1m').start, Date.UTC(2025, 2, 4));
  assert.equal(wishActivityPeriod(activity, '1m').total, 1);
  const old = collectWishActivity([pull(2500), pull(0)]);
  const { buckets, total } = wishActivityPeriod(old, old.ranges.at(-1).id);
  assert.ok(buckets.length <= 25);
  assert.equal(total, 2);
  assert.equal(buckets.at(-1).to, latest);
  buckets.slice(1).forEach(({ from }, i) => assert.equal(from, buckets[i].to + day));
});
test('item icons resolve both numeric game IDs and imported names without fuzzy guesses', () => {
  assert.equal(wishItemPosition({ itemId:'10000089' }), wishItemPosition({ name:'Furina' }));
  assert.ok(Number.isInteger(wishItemPosition({ name:'Furina' })));
  assert.equal(wishItemPosition({ itemId:'13501' }), wishItemPosition({ name:'Staff of Homa' }));
  assert.ok(Number.isInteger(wishItemPosition({ name:'Staff of Homa' })));
  assert.equal(wishItemPosition({ name:'Unknown 3★ item' }), null);
  assert.equal(wishItemPosition({ name:'__proto__' }), null);
});

test('six-month layout has exactly six calendar bars with full English month names', () => {
  const account=collectWishActivity(['2026-06-05','2026-06-30','2026-07-01','2026-08-03','2026-12-05'].map(time=>({time})));
  const six=wishActivityPeriod(account,'6m');
  assert.deepEqual(six.buckets.map(b=>b.label),['July','August','September','October','November','December']);
  assert.deepEqual(six.buckets.map(b=>b.total),[1,1,0,0,0,1]);
  assert.equal(six.total,3);
  assert.match(six.buckets[0].dates,/2026/);
  assert.deepEqual(wishActivityPeriod(account,'3m').buckets.map(b=>b.label),['October','November','December']);
  assert.equal(wishActivityPeriod(account,'1m').buckets.length,4);
  assert.equal(wishActivityPeriod(account,'12m').total,5);
});
test('chart has seven zero bars before any history is available, without adding pulls',()=>{
  const activity=emptyWishActivity(Date.UTC(2026,11,5,21));
  const chart=wishActivityPeriod(activity);
  assert.equal(activity.empty,true);
  assert.equal(activity.days.size,0);
  assert.equal(chart.total,0);
  assert.equal(chart.buckets.length,7);
  assert(chart.buckets.every(b=>b.total===0));
  assert.equal(chart.buckets.at(-1).to,latest);
});

test('one month shows four consecutive dated weeks with no overlap, including zero weeks', () => {
  const account=collectWishActivity([pull(0),pull(6),pull(7),pull(13),pull(21),pull(27),pull(28)]);
  const {buckets,total}=wishActivityPeriod(account,'1m');
  assert.deepEqual(buckets.map(b=>b.label),['8–14 Nov','15–21 Nov','22–28 Nov','29 Nov–5 Dec']);
  assert.deepEqual(buckets.map(b=>b.total),[2,0,2,2]);
  assert.equal(total,6);
  assert.equal(buckets[0].from,latest-27*day);
  assert.equal(buckets.at(-1).to,latest);
  buckets.slice(1).forEach(({from},i)=>assert.equal(from,buckets[i].to+day));
  assert(buckets.every(({from,to})=>to-from===6*day));
});
