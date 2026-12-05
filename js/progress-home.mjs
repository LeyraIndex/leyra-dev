import { icon } from './icons.mjs?v=20261205.achievement-checklist';

import { sectionSwitch } from './section-switch.mjs?v=20261205.section-switches';

const cards = [
  { key:'achievements', title:'Achievement Tracker', label:'Complete', glyph:'nav-checklist', to:'#achievements',
    text:'Mark achievements as completed and see what’s left by category.', tags:['Checklist','Categories'],
    drawing:'<path d="m61 31 12 30m14 0 12-30H61m-2 0H43l18 42m40-42h16L99 73" opacity=".65"/><circle cx="80" cy="82" r="26" fill="#23202c"/><circle cx="80" cy="82" r="19" opacity=".48"/><path d="m70 82 7 7 13-14"/><path d="m119 76 9-4m-9 16 11 1m-83-13-9-4m7 16-10 1" opacity=".55"/>' },
  { key:'wish', title:'Wish Counter', label:'Review', glyph:'spark', to:'#tools/wish',
    text:'Import your wish history, check pity and back up your pulls as JSON.', tags:['Pity','Wish history','Local backups'],
    drawing:'<path d="m84 32 9 23 23 9-23 9-9 23-9-23-23-9 23-9 9-23Z" fill="currentColor" fill-opacity=".12"/><path d="m124 32 5 10 10 5-10 5-5 10-5-10-10-5 10-5 5-10ZM44 78l4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" opacity=".7"/><path d="M28 64l15-13m62 44 14-13m-11 25 24-19" opacity=".55"/>' },
  { key:'calculator', title:'Upgrade Calculator', label:'Plan', glyph:'nav-book', to:'#tools/calculator',
    text:'Work out the XP books, Mora and materials needed for ascensions and talents.', tags:['Levels','Ascension','Talents'],
    drawing:'<rect x="48" y="21" width="68" height="87" rx="8" fill="#211c26"/><rect x="60" y="33" width="44" height="15" rx="3"/><path d="M61 62h8m9 0h8m9 0h8M61 75h8m9 0h8m9 0h8M61 88h8m9 0h8m9 0h8"/><path d="m32 69 5 5m-8 9 8 1m87-22 8-6m-7 17 11-2" opacity=".64"/>' },
  { key:'collection', title:'My Collection', label:'Organize', glyph:'bookmark', to:'#my-collection',
    text:'Keep track of the characters and weapons you own.', tags:['Characters','Weapons'],
    drawing:'<rect x="37" y="37" width="56" height="76" rx="8" transform="rotate(-16 37 37)" opacity=".55"/><rect x="62" y="23" width="57" height="78" rx="8" fill="#171c2a"/><circle cx="90" cy="48" r="10"/><path d="M75 77v-2a15 15 0 0 1 30 0v2m-30 9h30"/><path d="m121 34 8-7m-2 17 10-1" opacity=".65"/>' },
];
const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>';
const placeholder = key => `<span class="skeleton-shape skeleton-${key}"></span>`;

export function progressSwitch(current, detail = false, loading = false) {
  const titles = { collection:'Collection', calculator:'Calculator', wish:'Wish Counter', achievements:'Achievements' };
  const tabs = [{key:'progress',title:'Progress',to:'#tools'}, ...cards.map(({key,to}) => ({key,title:titles[key],to}))];
  return sectionSwitch('Progress',tabs,current,detail,loading);
}

export function progressHome(loading = false) {
  return `<div class="progress-hub${loading ? ' progress-hub-loading skeleton-shell' : ''}"${loading ? ' aria-hidden="true" inert' : ''}>
    <header class="reference-hero">
      <div class="reference-hero-kicker">${icon('nav-progress', 17)} Adventurer’s Toolkit</div>
      <h1>Progress</h1>
      <p>Plan your next upgrade, keep track of your collection and see how far you’ve come.</p>
    </header>
    <div class="progress-hub-grid">${cards.map(({key,title,label,glyph,to,text,tags,drawing})=>`
      <${loading ? 'div' : 'a'} class="progress-hub-card progress-hub-${key}"${loading ? '' : ` href="${to}"`}>
        <div class="progress-hub-body">
          <div class="progress-hub-copy">
            <div class="progress-hub-kicker">${icon(glyph,17)} ${label}</div>
            <h2>${loading ? placeholder('title') : title}</h2><p>${loading ? placeholder('line') : text}</p>
            <ul class="progress-hub-tags" aria-label="Features">${tags.map(tag=>`<li>${loading ? ' ' : tag}</li>`).join('')}</ul>
          </div>
          <div class="progress-hub-art" aria-hidden="true">
            <svg width="165" height="135" viewBox="0 0 165 135" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="82" cy="65" r="53" opacity=".19"/><circle cx="82" cy="65" r="61" stroke-dasharray="2 6" opacity=".32"/>
              <path d="M10 65h145m-73-62v124" opacity=".15"/>${drawing}
            </svg>
          </div>
        </div>
        <div class="progress-hub-foot">${loading ? placeholder('short') : `Open ${title} ${arrow}`}</div>
      </${loading ? 'div' : 'a'}>`).join('')}</div>
  </div>`;
}
