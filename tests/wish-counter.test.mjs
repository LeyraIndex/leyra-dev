import test from 'node:test';
import assert from 'node:assert/strict';
import { bannerSummary, loadWishes, mergeWishFile, parseWishFile, saveWishes } from '../js/wish-data.mjs';

const uid = '712345678';
const other = '812345678';
const id = n => String(1700000000000000000n + BigInt(n));
const wish = (n, banner = '301', rank = 3) => ({
  id: id(n), banner, rank, time: '2026-12-04 10:00:00', name: rank === 5 ? 'Amber' : 'Debate Club',
});
const empty = { accounts: [] };
const data = (pulls, account = uid) => parseWishFile({
  format: 'leyra.wishes', version: 1, accounts: [{ uid: account, pulls }],
});
const confirm = (...keys) => new Set(keys.map(key => uid + ':' + key));
const account = document => document.accounts[0];

test('merges overlap by full-precision ID and preserves older wishes', () => {
  const first = mergeWishFile(empty, data([wish(1), wish(2, '301', 5), wish(3)])).document;
  const { document, preview } = mergeWishFile(first, data([wish(3), wish(4), wish(4)]));
  assert.deepEqual(account(document).pulls.map(row => row.id), [1, 2, 3, 4].map(id));
  assert.deepEqual(preview, [{ uid, added: 1, duplicates: 2, previous: 3, total: 4 }]);
});

test('confirmed overlapping ranges can establish pity but disjoint or contradicted ranges cannot', () => {
  const start = mergeWishFile(empty, data([wish(2, '301', 5), wish(4)]), confirm('301')).document;
  assert.equal(bannerSummary(account(start), '301').pity, 1);
  const disjoint = mergeWishFile(start, data([wish(5), wish(6)]), confirm('301')).document;
  assert.equal(bannerSummary(account(disjoint), '301').pity, null);
  const overlap = mergeWishFile(start, data([wish(4), wish(5), wish(6)]), confirm('301')).document;
  assert.equal(bannerSummary(account(overlap), '301').pity, 3);
  assert.equal(bannerSummary(account(mergeWishFile(overlap, data([wish(3)])).document), '301').pity, null);
  assert.equal(bannerSummary(account(mergeWishFile(overlap, data([wish(7)])).document), '301').pity, null);
  assert.equal(bannerSummary(account(mergeWishFile(empty, data([wish(2, '301', 5), wish(4)])).document), '301').pity, null);
  const unknownRarity = mergeWishFile(empty, data([wish(2, '301', 5), wish(4, '301', null)]), confirm('301')).document;
  assert.equal(bannerSummary(account(unknownRarity), '301').pity, null);
});

test('Character Event and Event-2 share pity, the four other pools are independent', () => {
  const input = data([wish(1, '301', 5), wish(2, '302', 5), wish(3, '200', 5), wish(4, '500', 5), wish(5, '100', 5),
    wish(6, '400'), wish(7, '301', 4), wish(8, '302')]);
  const result = account(mergeWishFile(empty, input, confirm('301', '302', '200', '500', '100')).document);
  assert.equal(bannerSummary(result, '301').pity, 2);
  assert.equal(bannerSummary(result, '302').pity, 1);
  for (const key of ['200', '500', '100']) assert.equal(bannerSummary(result, key).pity, 0);
});

test('UIGF is conservative, duplicates are per UID, and native JSON round-trips', async () => {
  const uigf = { info: { version: 'v4.2' }, hk4e: [{ uid: other, list: [
    { id: id(1), gacha_type: '301', item_id: '10000021', rank_type: '5', time: '2026-12-04 10:00:00' },
  ] }] };
  const first = mergeWishFile(empty, data([wish(1, '301', 5), wish(2)]), confirm('301')).document;
  const { document } = mergeWishFile(first, parseWishFile(uigf));
  assert.equal(document.accounts.length, 2);
  assert.equal(account(document).pulls.length, 2);
  assert.equal(bannerSummary(document.accounts[1], '301').pity, null);
  const store = new Map();
  const storage = { getItem: key => store.get(key) ?? null, setItem: (key, raw) => store.set(key, raw) };
  await saveWishes(null, document, storage, null);
  assert.deepEqual(mergeWishFile(empty, loadWishes(storage).document).document, document);
  await assert.rejects(saveWishes(null, document, storage, null), /another tab/);
  assert.throws(() => mergeWishFile(document, data([wish(1, '302', 5)])), /disagree/);
  assert.throws(() => data([{ ...wish(1), id: Number(id(1)) }]), /invalid ID/);
});
