import { icon } from './icons.mjs?v=20261201.2';
import { gameAsset, isGameAsset } from './game.mjs';
// Scores are calculated exclusively by the server.
const previews = [
  ['Columbina','Columbina','Hydro','HP · CRIT Rate · CRIT DMG · EM · ER'],
  ['Arlecchino','Arlecchino','Pyro','ATK · CRIT Rate · CRIT DMG · EM'],
  ['Kaedehara Kazuha','Kazuha','Anemo','EM · ER'],
  ['Flins','Flins','Electro','ATK · CRIT Rate · CRIT DMG · EM · ER'],
  ['Skirk','SkirkNew','Cryo','ATK · CRIT Rate · CRIT DMG'],
  ['Nefer','Nefer','Dendro','EM · CRIT Rate · CRIT DMG'],
  ['Nahida','Nahida','Dendro','EM · CRIT Rate · CRIT DMG · ATK'],
  ['Mavuika','Mavuika','Pyro','ATK · CRIT Rate · CRIT DMG · EM'],
  ['Sandrone','MarionetteNew','Cryo','ATK · CRIT Rate · CRIT DMG · EM'],
  ['Mitya','Mitya','Electro','CRIT Rate · CRIT DMG · EM · ER'],
  ["Vesna","Vesna","Anemo","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Wriothesley","Wriothesley","Cryo","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Yumemizuki Mizuki","Mizuki","Anemo","CRIT Rate · CRIT DMG · EM · ER"],
  ["Varka","Varka","Anemo","CRIT Rate · CRIT DMG · ATK"],
  ["Klee","Klee","Pyro","CRIT Rate · CRIT DMG · ATK · ER"],
  ["Lohen","Lohen","Cryo","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Mualani","Mualani","Hydro","CRIT Rate · CRIT DMG · HP · EM · ER"],
  ["Varesa","Varesa","Electro","CRIT Rate · CRIT DMG · ATK · ER"],
  ["Ineffa","Ineffa","Electro","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Durin","Durin","Pyro","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Yae Miko","Yae","Electro","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Odette","Odette","Cryo","CRIT Rate · CRIT DMG · ATK · EM"],
  ["Linnea","Linnea","Geo","CRIT Rate · CRIT DMG · DEF · EM · ER"],
  ['Venti','Venti','Anemo','ATK · CRIT Rate · CRIT DMG'],
];
export const isBuildScoreCharacter = name => previews.some(([character]) => character === name);
// Render only public server-ranked rows.
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function rankingAvatar(source) {
  if (typeof source === 'string' && source.endsWith('/UI_AvatarIcon_Side_Xiao.png')) source = source.replace('UI_AvatarIcon_Side_Xiao.png', 'UI_AvatarIcon_Xiao.png');
  return isGameAsset(source)
    ? `<img class="avatar" data-fallback src="${escapeHtml(source)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : `<span class="avatar image-placeholder">${icon('star')}</span>`;
}
const pointFormat = new Intl.NumberFormat('en-GB', {maximumFractionDigits: 2});
function formatPoints(value) {
  return value == null || !Number.isFinite(Number(value)) ? '—' : pointFormat.format(Number(value));
}
// Shared Roll Value quality bands for all characters; presentation only.
const scoreBands = [75,70,63,55,45,33];
const previousScoreBands = [90,80,70,60,50,35];
const legacyScoreBands = [3400,3200,2800,2400,2000,1500];
const scoreTiers = ['mythic','legendary','epic','rare','uncommon','common','basic'];
const cvTiers = ['legendary','excellent','great','good','average','basic'];
// Independent visual quality bands for five-artifact totals.
const cvBands = [220,190,160,130,100];
function qualityLabel(value,bands,tiers=cvTiers,variant='cv') {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  const score = Number(value);
  const index = bands ? bands.findIndex(min=>score>=min) : -1;
  const tier = tiers[index < 0 ? tiers.length-1 : index];
  const label = tier[0].toUpperCase()+tier.slice(1);
  return '<span class="ranking-score ranking-score--'+tier+' ranking-quality--'+variant+'" title="'+label+'" aria-label="'+formatPoints(value)+', '+label+'">'+formatPoints(value)+'</span>';
}
function localDetail(category,content,attributes,label) {
  return '<button type="button" class="ranking-detail-trigger ranking-metric-trigger" data-ranking-category="'+category+'" '+attributes+' aria-label="'+escapeHtml(label)+'" aria-expanded="false">'+content+'</button>';
}
function scoreLabel(row) {
  const relevant=row.statWeights ? Object.entries(row.statWeights).map(([stat,weight])=>`${stat} ${Math.round(weight*100)}%`).join(' · ') : previews.find(([name])=>name===row.characterName)?.[3]??'';
  const flat='';
  return localDetail('rv',qualityLabel(row.score,row.scoreVersion===3?scoreBands:row.scoreVersion===2?previousScoreBands:legacyScoreBands,scoreTiers,'rv'),'data-build-role="'+escapeHtml(row.buildRole??'')+'" data-team-type="'+escapeHtml(row.teamType??'')+'" data-substat-points="'+escapeHtml(row.substatPoints??'')+'" data-mainstat-points="'+escapeHtml(row.mainstatPoints??'')+'" data-substat-max-points="'+escapeHtml(row.substatMaxPoints??'')+'" data-mainstat-max-points="'+escapeHtml(row.mainstatMaxPoints??'')+'" data-em-points="'+escapeHtml(row.emPoints??'')+'" data-er-points="'+escapeHtml(row.erPoints??'')+'" data-score-model="'+escapeHtml(row.scoreModel??'')+'" data-em="'+escapeHtml(row.em??'')+'" data-er="'+escapeHtml(row.er??'')+'" data-score-version="'+escapeHtml(row.scoreVersion??'')+'" data-value="'+escapeHtml(row.score)+'" data-substat-rv="'+escapeHtml(row.substatRv??'')+'" data-mainstat-rv="'+escapeHtml(row.mainstatRv??'')+'" data-relevant="'+escapeHtml(relevant)+'" data-weight-note="'+escapeHtml(flat)+'"','Roll Value details');
}
function critLabel(row) {
  return localDetail('cv',qualityLabel(row.cv,cvBands),'data-value="'+escapeHtml(row.cv??'')+'" data-crit-rate="'+escapeHtml(row.critRate??'')+'" data-crit-dmg="'+escapeHtml(row.critDmg??'')+'"','Crit Value details');
}
function characterPortrait(row) {
  const picture=rankingAvatar(row.characterArtwork ?? gameAsset('UI_AvatarIcon_'+(previews.find(([name])=>name===row.characterName)?.[1]??'')));
  const id=String(row.characterId??'').match(/^c-(\d{1,10}(?:-\d{1,10})?)$/)?.[1];
  return id?'<button type="button" class="ranking-detail-trigger" data-ranking-category="characters" data-ranking-id="'+id+'" aria-label="'+escapeHtml(row.characterName)+' details" aria-expanded="false">'+picture+'</button>':picture;
}
function rankStyle(rank) {
  return ({1:'gold',2:'silver',3:'bronze'})[Number(rank)] ?? 'standard';
}
function constellationLabel(row) {
  return row.constellations != null && /^[0-6]$/.test(String(row.constellations)) ? '<button type="button" class="ranking-constellation ranking-detail-trigger" data-ranking-category="constellations" data-ranking-id="'+escapeHtml(String(row.characterId??'').replace(/^c-/,''))+'" data-constellation="'+row.constellations+'" aria-label="Constellation '+row.constellations+' details" aria-expanded="false">C'+row.constellations+'</button>' : '—';
}
function weaponLabel(row) {
  const name=escapeHtml(row.weaponName ?? 'Equipped weapon');
  const picture=isGameAsset(row.weaponIcon) ? '<img class="ranking-weapon" src="'+escapeHtml(row.weaponIcon)+'" alt="" loading="lazy" data-fallback referrerpolicy="no-referrer">' : '<span class="ranking-weapon ranking-weapon-empty">—</span>';
  if (!/^\d{1,10}$/.test(String(row.weaponId??''))) return '<span title="'+name+'">'+picture+'</span>';
  return '<button type="button" class="ranking-detail-trigger" data-ranking-category="weapons" data-ranking-id="'+Number(row.weaponId)+'" data-level="'+escapeHtml(row.weaponLevel??'')+'" data-refinement="'+escapeHtml(row.weaponRefinement??'')+'" data-promote="'+escapeHtml(row.weaponPromote??'')+'" aria-label="'+name+' details" aria-expanded="false">'+picture+'</button>';
}
function artifactSetLabel(row) {
  const sets = Array.isArray(row.artifactSets) ? row.artifactSets.filter(set=>set && [2,4].includes(Number(set.pieces))) : [];
  if (!sets.length) return '—';
  const description = Array.isArray(row.setBonuses) ? row.setBonuses.filter(x=>typeof x==='string').join(' · ') : '';
  return '<span class="ranking-artifact-sets" aria-label="'+escapeHtml(description || 'Active artifact sets')+'">'+sets.slice(0,2).map(set=>'<button type="button" class="ranking-artifact-set ranking-detail-trigger" data-ranking-category="artifacts" data-ranking-id="'+escapeHtml(set.id)+'" aria-label="Artifact set details" aria-expanded="false">'+(isGameAsset(set.icon)?'<img src="'+escapeHtml(set.icon)+'" alt="" data-fallback loading="lazy" referrerpolicy="no-referrer">':'<span class="ranking-artifact-placeholder">'+icon('star')+'</span>')+'<small>'+Number(set.pieces)+'</small></button>').join('')+'</span>';
}
export function buildScoreRows(rows = []) {
  return rows.map(row => `<tr class="ranking-build-row ranking-rank--${rankStyle(row.rank)}" data-build-id="${escapeHtml(row.id)}"><td><button class="ranking-open-build" type="button" aria-label="Open ${escapeHtml(row.characterName)} build for ${escapeHtml(row.playerName)}" aria-haspopup="dialog">${escapeHtml(row.rank)}</button></td><td><span class="identity">${rankingAvatar(row.playerAvatar ?? row.avatar)}${/^p-[a-f0-9]{32}$/.test(row.playerId ?? '') ? `<a class="ranking-player-link" href="#players/${encodeURIComponent(row.playerId)}">${escapeHtml(row.playerName)}</a>` : escapeHtml(row.playerName)}</span></td><td><span class="identity ranking-character-identity"><span class="ranking-character-icons">${characterPortrait(row)}${weaponLabel(row)}</span><span class="ranking-character-name">${escapeHtml(row.characterName)}</span></span></td><td class="ranking-constellation-cell">${constellationLabel(row)}</td><td class="ranking-artifact-cell">${artifactSetLabel(row)}</td><td class="ranking-score-cell">${scoreLabel(row)}</td><td class="ranking-score-cell">${critLabel(row)}</td></tr>`).join('');
}
const pickerElements = { Pyro:'Fire', Hydro:'Water', Anemo:'Wind', Electro:'Electric', Dendro:'Grass', Cryo:'Ice', Geo:'Rock' };
function pickerElementButtons() {
  return '<button type="button" class="picker-element" data-picker-element="" aria-pressed="true">'+icon('globe')+'<span>All</span></button>'+Object.entries(pickerElements).map(([element,asset])=>`<button type="button" class="picker-element ranking-element--${element.toLowerCase()}" data-picker-element="${element.toLowerCase()}" aria-pressed="false" title="${element}"><img src="${element==='Cryo'?'https://gi.yatta.moe/assets/UI/UI_Buff_Element_Ice.png':gameAsset('UI_Buff_Element_'+asset)}" alt="" width="24" height="24" data-fallback ${element==='Cryo'?'data-game-icon-fallback="assets/icons/cryo-fallback.svg"':''} referrerpolicy="no-referrer"><span>${element}</span></button>`).join('');
}
export function matchesPickerCharacter(name, element, query = '', selectedElement = '') {
  query = query.trim().toLowerCase();
  return (!selectedElement || element === selectedElement) && (name.includes(query) || element.includes(query));
}
const pageSize = 20;
function rankingPager(url, total, offset) {
  const pageCount = Math.max(1, Math.ceil(Number(total) / pageSize) || 1);
  if (pageCount <= 1 && offset === 0) return '';
  const currentPage = Math.min(pageCount, Math.floor(offset / pageSize) + 1);
  const arrow = direction => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction === 'previous' ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'}"/></svg>`;
  const step = (direction, label, href) => {
    const content = direction === 'previous'
      ? `${arrow(direction)}<span>${label}</span>`
      : `<span>${label}</span>${arrow(direction)}`;
    const className = "button ranking-page-action ranking-page-action--" + direction;
    return href
      ? `<a class="${className}" href="${href}" rel="${direction === 'previous' ? 'prev' : 'next'}" aria-label="${label} page">${content}</a>`
      : `<button class="${className}" type="button" disabled aria-label="${label} page">${content}</button>`;
  };
  return `<nav class="ranking-pagination" aria-label="Leaderboard pages">
    ${step('previous', 'Previous', offset > 0 ? url(Math.max(0, offset - pageSize)) : null)}
    <span class="ranking-page-number" aria-current="page">Page <strong>${currentPage}</strong> of ${pageCount}</span>
    ${step('next', 'Next', offset + pageSize < total ? url(offset + pageSize) : null)}
  </nav>`;
}

export function buildScorePage(rows = [], selected = '', total = rows.length, offset = 0) {
  const url = (name, start = 0) => '#build-score?' + new URLSearchParams({character:name,offset:String(start)}).toString();
  return `<div class="page-heading"><h1>Build Score Leaderboards</h1><p>Live rankings use character-specific build scoring. Open a score for its breakdown.</p></div>
  <div class="build-ranking-layout">
  <dialog class="character-filter-dialog" id="character-filter-dialog" aria-labelledby="character-filter-title">
    <div class="character-filter-controls"><div class="character-filter-header"><div class="picker-title"><span class="picker-title-icon">${icon('users')}</span><div><h2 id="character-filter-title">Select character</h2><p>Explore character leaderboards.</p></div></div><form method="dialog"><button class="button character-filter-close" aria-label="Close character filter" type="submit"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></form></div>
    <label class="character-filter-search">${icon('search')}<input type="search" placeholder="Search characters…" aria-label="Search characters" autocomplete="off"></label>
    <div class="picker-elements" role="group" aria-label="Filter by element">${pickerElementButtons()}</div>
    <a class="build-ranking-filter picker-global" href="${url('')}" aria-label="All characters" ${!selected?'aria-current="true"':''}><span class="build-ranking-filter-icon">${icon('globe')}</span><span class="build-ranking-name">Global rankings<small>View all characters together</small></span><span class="picker-global-arrow" aria-hidden="true">→</span></a>
    <div class="picker-list-heading"><span>Characters</span><span class="picker-count" role="status">${previews.length} characters</span></div></div>
    <div class="picker-scroll"><nav class="build-ranking-filters character-filter-grid" aria-label="Leaderboard categories">
  ${[...previews].sort((a,b)=>a[0].localeCompare(b[0],'en')).map(([name,asset,element,stats])=>`<div class="build-ranking-filter-group" data-character-option="${escapeHtml(name.toLowerCase())}" data-element="${escapeHtml(element.toLowerCase())}"><a class="build-ranking-filter ranking-element--${element.toLowerCase()}" href="${url(name)}" aria-label="${name}" title="${name}" ${selected===name?'aria-current="true"':''}><img src="${escapeHtml(rows.find(row=>row.characterName===name && isGameAsset(row.characterArtwork))?.characterArtwork ?? gameAsset('UI_AvatarIcon_'+(name==='Skirk'?'SkirkNew_Circle':asset)) ?? '')}" alt="" width="44" height="44" loading="lazy" data-fallback referrerpolicy="no-referrer"><span class="build-ranking-name">${name}<small class="ranking-element-label">${element}</small></span><span class="picker-selected-mark" aria-hidden="true">✓</span></a></div>`).join('')}
  </nav>
    <div class="character-filter-empty" hidden><span>${icon('search')}</span><strong>No matching characters</strong><p>Try a different name or element.</p><button class="button" type="button" data-picker-reset>Clear filters</button></div></div>
  </dialog>
  <section class="panel details build-ranking-results"><div class="ranking-toolbar"><div><h2>${escapeHtml(selected || "Global")} rankings</h2><p>${escapeHtml(total)} builds ranked by role-specific RV Score (0–100). Click a row to view its build.</p></div><div class="ranking-filter-actions">${selected ? `<a class="button character-filter-reset" href="${url('')}" title="Reset character filter" aria-label="Reset character filter"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2.7 6.4M3 4v7h7"/></svg><span>Reset filter</span></a>` : ''}<button type="button" class="button character-filter-trigger" aria-haspopup="dialog" aria-controls="character-filter-dialog"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/><circle cx="8" cy="7" r="2" fill="var(--raised)"/><circle cx="15" cy="12" r="2" fill="var(--raised)"/></svg><span>${escapeHtml(selected || "All characters")}</span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div></div><div class="table-wrap"><table class="ranking-table"><colgroup><col class="ranking-col-rank"><col class="ranking-col-player"><col class="ranking-col-character"><col class="ranking-col-cons"><col class="ranking-col-artifact"><col class="ranking-col-value"><col class="ranking-col-value"></colgroup><thead><tr><th>Rank</th><th>Player</th><th>Character</th><th class="ranking-constellation-cell" title="Constellation">Cons.</th><th class="ranking-artifact-cell" title="Active 2-piece or 4-piece artifact sets">Artifact Set</th><th class="ranking-score-cell" title="Normalized Roll Value score out of 100">RV Score</th><th class="ranking-score-cell" title="Artifact Crit Value">Crit Value</th></tr></thead><tbody>${buildScoreRows(rows) || '<tr><td colspan="7">No ranked builds yet.</td></tr>'}</tbody></table></div>${rankingPager(start => url(selected, start), total, offset)}</section></div>`;
}

export function connectCharacterFilter(root) {
  const dialog = root.querySelector('#character-filter-dialog');
  const trigger = root.querySelector('.character-filter-trigger');
  if (!dialog || !trigger) return;
  const search = dialog.querySelector('input[type="search"]');
  const options = [...dialog.querySelectorAll('[data-character-option]')];
  const empty = dialog.querySelector('.character-filter-empty');
  const elements = [...dialog.querySelectorAll('[data-picker-element]')];
  const count = dialog.querySelector('.picker-count');
  const scroller = dialog.querySelector('.picker-scroll');
  let selectedElement = '';
  const filter = () => {
    let matches = 0;
    for (const option of options) {
      option.hidden = !matchesPickerCharacter(option.dataset.characterOption, option.dataset.element, search.value, selectedElement);
      if (!option.hidden) matches++;
    }
    for (const button of elements) button.setAttribute('aria-pressed', String(button.dataset.pickerElement === selectedElement));
    count.textContent = matches + (matches === 1 ? ' character' : ' characters');
    empty.hidden = matches > 0;
    scroller.scrollTop = 0;
  };
  const reset = () => { search.value = ''; selectedElement = ''; filter(); };
  trigger.addEventListener('click', () => {
    reset();
    dialog.showModal();
    search.focus({preventScroll:true});
  });
  for (const button of elements) button.addEventListener('click', () => {
    selectedElement = button.dataset.pickerElement;
    filter();
  });
  dialog.querySelector('[data-picker-reset]').addEventListener('click', () => { reset(); search.focus(); });
  search.addEventListener('input', filter);
  dialog.addEventListener('close', () => { if (trigger.isConnected) trigger.focus({preventScroll:true}); });
  dialog.addEventListener('click', event => {
    if (event.target.closest('a.build-ranking-filter')) dialog.close();
    else if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
}
