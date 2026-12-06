import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeWishFile, parseWishFile } from '../js/wish-data.mjs';

const pull = (uid, id, type, legacyType = type) => ({
  uid, id, gacha_type: type, uigf_gacha_type: legacyType, item_id: '10000052',
  rank_type: '5', time: '2026-11-29 12:00:00', count: '1',
});
const sample = {
  info: { version: 'v4.2', export_app: 'Fixture', export_timestamp: 1795950000 },
  hk4e: [
    { uid: '777000001', timezone: 1, list: [pull('777000001', '1795950000000000010', '400', '301')] },
    { uid: '777000002', timezone: 1, list: [{ ...pull('777000002', '1795950000000000011', '302'), item_id: '15509', rank_type: undefined }] },
  ],
};

test('Windows UIGF export preserves account boundaries and the original wish IDs on reimport', () => {
  const input = parseWishFile(sample);
  const initial = mergeWishFile({ accounts: [] }, input);
  assert.deepEqual(initial.preview.map(x => [x.uid, x.added, x.duplicates]), [
    ['777000001', 1, 0], ['777000002', 1, 0],
  ]);
  assert.deepEqual(initial.document.accounts.map(a => [a.pulls[0].id, a.pulls[0].banner]), [
    ['1795950000000000010', '301'], ['1795950000000000011', '302'],
  ]);
  const repeated = mergeWishFile(initial.document, input);
  assert.deepEqual(repeated.preview.map(x => [x.uid, x.added, x.duplicates]), [
    ['777000001', 0, 1], ['777000002', 0, 1],
  ]);
  assert.deepEqual(repeated.document, initial.document);
});

test('UIGF item IDs resolve omitted names and rarities without guessing unknown items', () => {
  const imported = parseWishFile(sample);
  const known = imported.accounts[1].pulls[0];
  assert.equal(known.name, 'Thundering Pulse');
  assert.equal(known.rank, 5);
  const unknown = structuredClone(sample);
  unknown.hk4e[1].list[0].item_id = '999999999';
  const unresolved = parseWishFile(unknown).accounts[1].pulls[0];
  assert.equal(unresolved.rank, null);
  assert.equal(unresolved.name, null);
});

test('Leyra Wish History accepts all banners and does not cut off older wishes', () => {
  const uid = '777000001';
  const types = ['100','200','301','400','302','500'];
  const wishes = types.map((type, i) => ({
    ...pull(uid, '179595000000000001' + i, type),
    item_id: undefined, name: 'Keqing', time: i === 0 ? '2021-01-02 12:00:00' : '2026-11-29 12:00:00',
  }));
  const incoming = parseWishFile({ uid, wishes });
  const first = mergeWishFile({ accounts: [] }, incoming);
  assert.deepEqual(first.document.accounts[0].pulls.map(row => row.banner), ['100','200','301','301','302','500']);
  assert.equal(first.document.accounts[0].pulls[0].time, '2021-01-02 12:00:00');
  const repeated = mergeWishFile(first.document, parseWishFile({ uid, wishes }));
  assert.deepEqual(repeated.preview.map(row => [row.added,row.duplicates]), [[0,6]]);
});

test('Leyra Wish History rejects conflicting UIDs and numeric wish IDs', () => {
  const uid = '777000001';
  const item = pull(uid, '1795950000000000010', '200');
  assert.throws(() => parseWishFile({ uid, wishes: [{ ...item, uid: '777000002' }] }), /does not match/);
  assert.throws(() => parseWishFile({ uid, wishes: [{ ...item, id: Number(item.id) }] }), /invalid ID/);
});
