import { icon } from './icons.mjs?v=20261204.leyra-dev-nav-medal';

import { sectionSwitch } from './section-switch.mjs?v=20261205.section-switches';

const entries = [
  { key:'characters', title:'Characters', glyph:'nav-portrait', label:'The roster', description:'Explore character talents, constellations and ascension materials.', tags:['Elements','Talents','Ascension'], image:'https://leyra.org/assets/home/Furina.webp' },
  { key:'weapons', title:'Weapons', glyph:'sword', label:'The arsenal', description:'Compare weapon stats, passives and refinement effects.', tags:['Weapon types','Rarity','Refinement'], image:'https://act-webstatic.hoyoverse.com/hk4e/e20200928calculate/item_icon/6966dc8c/fa2ac4d5a0238fb674c44670652fc284.png' },
  { key:'artifacts', title:'Artifacts', glyph:'builds', label:'The sets', description:'Find artifact pieces and see what each set bonus does.', tags:['Set bonuses','Pieces','Rarity'], image:'https://enka.network/ui/UI_RelicIcon_15035_4.png' },
];

const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>';
const orbit='<svg class="database-atlas-orbit" width="320" height="240" viewBox="0 0 320 240" fill="none" aria-hidden="true"><g stroke="currentColor"><circle cx="160" cy="120" r="79"/><circle cx="160" cy="120" r="100" stroke-dasharray="2 7"/><path d="M35 120h250M160 4v232" opacity=".35"/><path d="m160 30 88 90-88 90-88-90 88-90Z" opacity=".42"/></g><g fill="currentColor"><circle cx="96" cy="73" r="3"/><circle cx="240" cy="102" r="2"/><circle cx="179" cy="219" r="2"/><path d="m257 52 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><path d="m67 174 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></g></svg>';
const placeholder = size => `<span class="skeleton-shape skeleton-${size}"></span>`;

export function databaseSwitch(current, detail = false, loading = false) {
  const tabs = [{key:'database',title:'Database'}, ...entries].map(({key,title}) => ({key,title,to:'#'+key}));
  return sectionSwitch('Database',tabs,current,detail,loading);
}

export function databaseHome(loading = false) {
  return `<div class="database-atlas${loading ? ' database-atlas-loading skeleton-shell' : ''}"${loading ? ' aria-hidden="true" inert' : ''}>
    <header class="reference-hero">
      <div class="reference-hero-kicker"><span aria-hidden="true">${icon('spark',16)}</span> Teyvat Reference</div>
      <h1>Database</h1>
      <p>Look up the characters, weapons and artifact sets behind your builds.</p>
    </header>
    <div class="database-atlas-grid">${entries.map((entry,i)=>{
      const {key,title,glyph,label,description,tags,image}=entry;
      return `<${loading ? 'div' : 'a'} class="database-atlas-card database-atlas-${key}"${loading ? '' : ` href="#${key}"`}>
        <div class="database-atlas-scene" aria-hidden="true">
          ${orbit}<span class="database-atlas-scene-icon">${icon(glyph,94)}</span>
          ${loading ? '' : `<img src="${image}" data-fallback data-portrait-fallback="" alt="" referrerpolicy="no-referrer" decoding="async" draggable="false">`}
          <span class="database-atlas-index">0${i+1}</span>
        </div>
        <div class="database-atlas-copy">
          <div class="database-atlas-kicker">${icon(glyph,17)} ${label}</div>
          <h2>${loading ? placeholder('title') : title}</h2>
          <p>${loading ? placeholder('line') : description}</p>
          <ul class="database-atlas-tags" aria-label="Topics">${tags.map(tag=>`<li>${loading ? ' ' : tag}</li>`).join('')}</ul>
        </div>
        <div class="database-atlas-foot">${loading ? placeholder('short') : `Browse ${title.toLowerCase()} ${arrow}`}</div>
      </${loading ? 'div' : 'a'}>`;
    }).join('')}</div>
  </div>`;
}
