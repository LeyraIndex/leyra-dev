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
    { uid: '777000002', timezone: 1, list: [pull('777000002', '1795950000000000011', '302')] },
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
