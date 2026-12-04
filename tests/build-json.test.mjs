import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDocument, buildStoragePrefix, localBuilds, parseBuildJson, storeBuild } from '../js/build-json.mjs';
import { personalCard } from '../js/personal-card.mjs';

const sample = {
  id: 's-private', uid: '712345678', playerId: 'p-private', playerName: 'Owner', savedName: 'Snapshot', rank: 1,
  characterId: 'c-10000021', name: 'Amber', level: 90, constellations: 0, element: 'Pyro', weaponType: 'Bow',
  artwork: 'https://example.test/foreign.png',
  stats: [['ATK', 2025], ['CRIT Rate', '50.7%']], talents: [['Normal attack', 10, null, 0]],
  weapon: { name: 'Aqua Simulacra', itemId: 15508, level: 90, refinement: 1 },
  artifacts: { Flower: { name: 'Gilded Corsage', rarity: 5, level: 20, mainStat: 'HP 4780', substats: [['CRIT DMG', '12.4%']] } },
};

test('JSON round-trips equipment and stats without player or server metadata', () => {
  const serialized = JSON.stringify(buildDocument(sample));
  const result = parseBuildJson(serialized).build;
  assert.deepEqual(result.artifacts, buildDocument(sample).build.artifacts);
  assert.deepEqual(result.weapon, buildDocument(sample).build.weapon);
  assert.deepEqual(result.stats, sample.stats);
  assert.doesNotMatch(serialized, /Owner|712345678|private|Snapshot|example\.test/);
  const card = personalCard(result);
  assert.match(card, /Aqua Simulacra/);
  assert.match(card, /Gilded Corsage/);
  assert.match(card, /2,025/);
  assert.match(card, /12\.4%/);
});

test('same canonical build imports once, including concurrent confirmations', async () => {
  const data = new Map([['leyra.collection.v1', 'untouched']]);
  const storage = {
    get length() { return data.size; },
    key: index => [...data.keys()][index],
    setItem: (key, value) => data.set(key, value),
    getItem: key => data.get(key) ?? null,
  };
  const doc = buildDocument(sample);
  const differentlySpaced = parseBuildJson(JSON.stringify(doc, null, 2));
  const results = await Promise.all([storeBuild(doc, storage), storeBuild(differentlySpaced, storage)]);
  assert.equal(results.filter(entry => entry.added).length, 1);
  assert.equal(results[0].key, results[1].key);
  assert.ok(results[0].key.startsWith(buildStoragePrefix));
  assert.equal(localBuilds(storage).size, 1);
  assert.equal(data.get('leyra.collection.v1'), 'untouched');
});

test('rejects invalid format and malformed card fields and escapes build text', () => {
  assert.throws(() => parseBuildJson('{"format":"leyra.build","version":2}'), /v1/);
  assert.throws(() => buildDocument({ ...sample, stats: [['ATK', {}]] }), /stat/);
  const html = personalCard(buildDocument({ ...sample, name: '<img src=x>' }).build);
  assert.match(html, /&lt;img src=x&gt;/);
  assert.doesNotMatch(html, /<img src=x>/);
});
