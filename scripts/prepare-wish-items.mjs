import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [packageDirectory, output = 'js/wish-items.mjs', iconIndex] = process.argv.slice(2);
const require = createRequire(resolve(packageDirectory, 'package.json'));
const library = require('genshin-db');
const { version } = require('genshin-db/package.json');
const options = { matchCategories:true, verboseCategories:true, resultLanguage:'English' };
const items = new Map();
const ids = new Map();
const icons = [];
for (const [type, group] of [['character','characters'], ['weapon','weapons']]) {
  const ranks = type === 'weapon' ? [3,4,5] : [4,5];
  for (const { name, rarity, id, images } of library[group]('names', options)) {
    if (!ranks.includes(rarity)) continue;
    const slug = name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');
    const key = type + ':' + slug;
    const icon = images?.filename_icon;
    if (iconIndex && /^UI_(?:AvatarIcon|EquipIcon)_[A-Za-z0-9_]+$/.test(icon ?? '')) {
      icons.push({ id, name, icon });
    }
    if (slug && !items.has(key)) items.set(key, [name, rarity]);
    if (Number.isSafeInteger(id) && id > 0) ids.set(id, [name, rarity]);
  }
}
await writeFile(output, '// English item names and rarities from genshin-db ' + version + ' (MIT).\n' +
  'export const wishItems = {\n' + [...items].sort(([a],[b]) => a.localeCompare(b))
    .map(([key,value]) => '  ' + JSON.stringify(key) + ': ' + JSON.stringify(value) + ',').join('\n') + '\n};\n' +
  'export const wishItemsById = {\n' + [...ids].sort(([a],[b]) => a - b)
    .map(([id,value]) => '  ' + JSON.stringify(String(id)) + ': ' + JSON.stringify(value) + ',').join('\n') + '\n};\n');

if (iconIndex) await writeFile(iconIndex, JSON.stringify(icons));
