import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [packageDirectory, cataloguePath, output] = process.argv.slice(2);
const require = createRequire(resolve(packageDirectory, 'package.json'));
const library = require('genshin-db');
const { version } = require('genshin-db/package.json');
const { characters } = JSON.parse(await readFile(cataloguePath, 'utf8'));
const options = { matchCategories: true, verboseCategories: true, resultLanguage: 'English' };
const talents = new Map(library.talents('names', options).map(row => [row.name, row]));
const materials = new Map(library.materials('names', options).map(row => [String(row.id), row]));
const schedules = [], steps = [], stepKey = new Map(), scheduleKey = new Map();
const byCharacter = {}, names = {}, icons = {};
function dedupe(key, list, map) {
  const serialized = JSON.stringify(key);
  if (!map.has(serialized)) { map.set(serialized, list.length); list.push(key); }
  return map.get(serialized);
}
for (const character of characters) {
  const source = talents.get(character.name.replace(/^(Aether|Lumine) \(/, 'Traveler ('));
  if (!source) continue;
  const levels = [];
  for (let level = 2; level <= 10; level++) {
    const rows = source.costs?.['lvl' + level];
    if (!Array.isArray(rows) || !rows.some(row => row?.id === 202)) break;
    const entries = rows.map(({id, name, count}) => {
      if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(count) || count <= 0) throw new Error('Invalid cost');
      names[id] = name;
      const icon = materials.get(String(id))?.images?.filename_icon;
      if (icon) icons[id] = icon;
      return [id, count];
    });
    levels.push(dedupe(entries, steps, stepKey));
  }
  if (levels.length !== 9) continue;
  byCharacter[character.id] = [
    dedupe(levels, schedules, scheduleKey),
    ...[1, 2, 3].map(index => source.images?.['filename_combat' + index] ?? null),
  ];
}
await writeFile(output, '{\n' +
  Object.entries({ sourceVersion:version, byCharacter, schedules, steps, materials:names, icons })
    .map(([k,v]) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n');
