import { icon } from './icons.mjs?v=20261205.achievement-checklist';

import { sectionSwitch } from './section-switch.mjs?v=20261205.section-switches';

const cards = [
  { key:'achievements', title:'Achievement Tracker', label:'Complete', glyph:'nav-checklist', to:'#achievements',
    text:'Mark achievements as completed and see what’s left by category.', tags:['Checklist','Categories'],
    art:'assets/achievement-icons/UI_AchievementIcon_O001.png' },
  { key:'wish', title:'Wish Counter', label:'Review', glyph:'spark', to:'#tools/wish',
    text:'Import your wish history, check pity and back up your pulls as JSON.', tags:['Pity','Wish history','Local backups'],
    art:'assets/event-art/hero-fate.webp' },
  { key:'calculator', title:'Upgrade Calculator', label:'Plan', glyph:'nav-book', to:'#tools/calculator',
    text:'Work out the XP books, Mora and materials needed for ascensions and talents.', tags:['Levels','Ascension','Talents'],
    art:'assets/home/progress/heros-wit.webp' },
  { key:'collection', title:'My Collection', label:'Organize', glyph:'bookmark', to:'#my-collection',
    text:'Keep track of the characters and weapons you own.', tags:['Characters','Weapons'],
    art:'assets/home/progress/inventory-backpack.webp' },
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
    <div class="progress-hub-grid">${cards.map(({key,title,label,glyph,to,text,tags,art})=>`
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
              <path d="M10 65h145m-73-62v124" opacity=".15"/>
            </svg>
            ${loading ? '' : `<img class="progress-hub-game-icon" src="${art}" alt="" width="90" height="90" decoding="async" draggable="false">`}
          </div>
        </div>
        <div class="progress-hub-foot">${loading ? placeholder('short') : `Open ${title} ${arrow}`}</div>
      </${loading ? 'div' : 'a'}>`).join('')}</div>
  </div>`;
}
