import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeWishFile, parseWishFile } from '../js/wish-data.mjs';

const pull = (uid, id, type) => ({
  uid, id, gacha_type: type, item_id: '10000052',
  rank_type: '5', time: '2026-11-29 12:00:00',
});

test('Wish History JSON files keep separate UIDs and reimport without duplicates', () => {
  const fixtures = [
    { uid:'777000001', wishes:[pull('777000001','1795950000000000010','400')] },
    { uid:'777000002', wishes:[pull('777000002','1795950000000000010','302')] },
  ];
  const first = mergeWishFile({accounts:[]},parseWishFile(fixtures[0]));
  const both = mergeWishFile(first.document,parseWishFile(fixtures[1]));
  assert.deepEqual(both.document.accounts.map(a => [a.uid,a.pulls[0].id,a.pulls[0].banner]),[
    ['777000001','1795950000000000010','301'],['777000002','1795950000000000010','302'],
  ]);
  assert.equal(mergeWishFile(both.document,parseWishFile(fixtures[1])).preview[0].duplicates,1);
});

test('Wish History resolves omitted names and rarities from known item IDs', () => {
  const uid = '777000002';
  const base = { ...pull(uid,'1795950000000000011','302'),rank_type:undefined };
  const entry = item_id => parseWishFile({uid,wishes:[{...base,item_id}]}).accounts[0].pulls[0];
  assert.equal(entry('15509').name,'Thundering Pulse');
  assert.equal(entry('15509').rank,5);
  assert.equal(entry('999999999').name,null);
  assert.equal(entry('999999999').rank,null);
});

test('UIGF is no longer an accepted input format', () => {
  assert.throws(() => parseWishFile({info:{version:'v4.2'},hk4e:[{uid:'777000001',list:[]}]}), /Choose a Leyra Wish History JSON/);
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
