import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [packageDirectory, output = 'js/wish-items.mjs'] = process.argv.slice(2);
const require = createRequire(resolve(packageDirectory, 'package.json'));
const library = require('genshin-db');
const { version } = require('genshin-db/package.json');
const options = { matchCategories:true, verboseCategories:true, resultLanguage:'English' };
const items = new Map();
for (const [type, group] of [['character','characters'], ['weapon','weapons']]) {
  const ranks = type === 'weapon' ? [3,4,5] : [4,5];
  for (const { name, rarity } of library[group]('names', options)) {
    if (!ranks.includes(rarity)) continue;
    const slug = name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
    const key = type + ':' + slug;
    if (slug && !items.has(key)) items.set(key, [name, rarity]);
  }
}
await writeFile(output, '// English item names and rarities from genshin-db ' + version + ' (MIT).\n' +
  'export const wishItems = {\n' + [...items].sort(([a],[b]) => a.localeCompare(b))
    .map(([key,value]) => '  ' + JSON.stringify(key) + ': ' + JSON.stringify(value) + ',').join('\n') + '\n};\n');
