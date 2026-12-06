import { compareRankingRelease } from './ranking-release-order.mjs?v=20261205.yelan-leaderboard';
import { rankingSetRules } from './ranking-set-rules.mjs?v=20261205.yelan-leaderboard';
import { genshinStatIcon } from './genshin-stat-icons.mjs?v=20261202.329';
import { rankingProfiles } from './ranking-profile-data.mjs?v=20261205.yelan-leaderboard';
import { rvDisplayScore } from './rv-display.mjs?v=20261204.leyra-dev-rv-cap99';
import { icon } from './icons.mjs?v=20261205.achievement-checklist';
import { gameAsset, isGameAsset } from './game.mjs';
// Scores are calculated exclusively by the server.
const previews = [
  ['Yelan','Yelan','Hydro','CRIT Rate · CRIT DMG · HP% · Flat HP · ER'],
  ["Raiden Shogun","Shougun","Electro","CRIT Rate · CRIT DMG · ER · ATK% · Flat ATK"],
  ["Furina","Furina","Hydro","CRIT Rate · CRIT DMG · HP% · Flat HP · ER"],
  ["Escoffier","Escoffier","Cryo","CRIT Rate · CRIT DMG · ATK% · Flat ATK · ER"],
  ["Hu Tao","Hutao","Pyro","CRIT Rate · CRIT DMG · HP% · Flat HP · EM · ATK%"],
  ['Cryo Traveler','PlayerBoy','Cryo','CRIT Rate · CRIT DMG · ATK · EM · ER'],
  ['Cyno','Cyno','Electro','CRIT Rate · CRIT DMG · ATK · EM · ER'],
  ['Neuvillette','Neuvillette','Hydro','HP · CRIT Rate · CRIT DMG · ER'],
  ['Kamisato Ayaka','Ayaka','Cryo','CRIT DMG · ATK · CRIT Rate · ER'],
  ['Zibai','Zibai','Geo','CRIT Rate · CRIT DMG · DEF · EM · ER'],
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
  ["Wriothesley","Wriothesley","Cryo","CRIT Rate · CRIT DMG · ATK · EM"],
  ["Yumemizuki Mizuki","Mizuki","Anemo","CRIT Rate · CRIT DMG · EM · ER"],
  ["Varka","Varka","Anemo","CRIT Rate · CRIT DMG · ATK"],
  ["Klee","Klee","Pyro","CRIT Rate · CRIT DMG · ATK · ER"],
  ["Lohen","Lohen","Cryo","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Mualani","Mualani","Hydro","CRIT Rate · CRIT DMG · HP · EM"],
  ["Varesa","Varesa","Electro","CRIT Rate · CRIT DMG · ATK · ER"],
  ["Ineffa","Ineffa","Electro","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Durin","Durin","Pyro","CRIT Rate · CRIT DMG · ATK · ER"],
  ["Yae Miko","Yae","Electro","CRIT Rate · CRIT DMG · ATK · EM · ER"],
  ["Odette","Odette","Cryo","CRIT Rate · CRIT DMG · ATK · EM"],
  ["Linnea","Linnea","Geo","CRIT Rate · CRIT DMG · DEF · EM · ER"],
  ['Venti','Venti','Anemo','ATK · CRIT Rate · CRIT DMG'],
];
const ventiSupport = 'Venti Support';
const wrioMelt = 'Wriothesley Reverse Melt';
const yaeStellar = 'Yae Miko Stellar-Conduct';
const nahidaOff = 'Nahida Off-field';
const characterModes = {
  'Cryo Traveler': [['Cryo Traveler','DPS'],['Cryo Traveler Support','Support']],
  Columbina: [['Columbina','Sub-DPS / Support'],['Columbina DPS','DPS']],
  Venti: [['Venti','Hexerei DPS'],[ventiSupport,'Support']],
  Wriothesley: [['Wriothesley','Stellar-Conduct'],[wrioMelt,'Reverse Melt']],
  'Yae Miko': [['Yae Miko','Aggravate'],[yaeStellar,'Stellar-Conduct']],
  Nahida: [['Nahida','On-field Spread'],[nahidaOff,'Off-field']],
};
const rankingCharacter = id => Object.entries(characterModes).find(([, modes]) => modes.some(([mode]) => mode === id))?.[0] ?? id;
const altFocus = {
  [ventiSupport]: 'EM · ER', [wrioMelt]: 'CRIT Rate · CRIT DMG · ATK · EM · ER',
  [yaeStellar]: 'CRIT Rate · CRIT DMG · ATK · EM', [nahidaOff]: 'EM · CRIT Rate · CRIT DMG · ER',
};
const mainStatNotes = {
  "Raiden Shogun": "This board evaluates Burst DPS, not Hyperbloom. ER and ATK% Sands both qualify; Electro DMG Bonus is preferred on Goblet.",
  "Furina": "HP%, CRIT, and ER support Furina’s off-field damage and Burst uptime. HP% and ER Sands are viable; Hydro DMG Bonus is an alternative Goblet.",
  "Escoffier": "This board is for Freeze off-field damage. ATK%, CRIT and ER count; ATK% is a viable alternative on Goblet or Circlet.",
  "Hu Tao": "This board evaluates Vaporize Hu Tao. HP% and EM Sands both qualify, with a Pyro DMG Goblet and CRIT Circlet preferred.",
  [ventiSupport]: 'Venti Support requires at least four equipped pieces of Viridescent Venerer. The set requirement determines eligibility.',
  Arlecchino: 'This is one shared ranking, regardless of equipped weapon. EM counts for Vaporize. A Pyro Goblet is preferred; an ATK% Goblet gets partial credit.',
  Durin: 'This ranking evaluates Durin as White Support. ATK% and Energy Recharge count; EM does not.',
  Columbina: 'The default off-field mode values Energy Recharge more strongly. A qualifying 4-piece support set places the build here; mixed builds can qualify for both modes.',
  'Columbina DPS': 'This mode evaluates on-field Lunar damage. Four pieces of Night of the Sky’s Unveiling place the build here; mixed builds can qualify for both modes.',
  Mualani: 'This Vaporize ranking prioritizes offensive rolls. Energy Recharge does not score.',
  'Cryo Traveler': 'This Stellar-Conduct ranking combines Aether and Lumine in their Cryo form only. ATK% or EM on Sands and Goblet, and CRIT on Circlet. Cryo DMG Bonus does not score.',
  'Cryo Traveler Support': 'This off-field mode prioritizes Burst uptime. The 4-piece support sets belong here; suitable mixed sets can qualify for both modes.',
  Cyno: 'This category is Stellar-Conduct only. ATK% is preferred on Sands and Goblet, CRIT on Circlet. EM is an alternative, and ER substats count. Electro DMG Bonus does not score.',
  Neuvillette: 'Charged Attack DPS favors HP% Sands, Hydro DMG Bonus Goblet, and CRIT Circlet. HP% Goblet and Circlet are close alternatives. ATK does not score.',
  'Kamisato Ayaka': 'Freeze favors ATK% Sands, Cryo DMG Bonus Goblet, and CRIT DMG Circlet. CRIT Rate and CRIT DMG substats have equal weight until the CRIT Rate cap. Ayaka’s Freeze RV uses 5% base CRIT Rate and 15 percentage points from assumed Cryo Resonance to check that cap. Only up to 80% CRIT Rate from artifacts can count. A separate Cryo Resonance bonus adds RV. Weapon CRIT Rate and Blizzard Strayer are excluded.',
  Wriothesley: 'Stellar-Conduct: ATK% or EM on Sands or Goblet, and CRIT on Circlet. One EM main stat gets 95% credit. If both Sands and Goblet have EM, each gets 47.5%. Cryo DMG Bonus and ER do not score.',
  [yaeStellar]: 'Stellar-Conduct: ATK% or EM on Sands or Goblet, and CRIT on Circlet. One EM main stat gets 95% credit. If both Sands and Goblet have EM, each gets 47.5%. Electro DMG Bonus and ER do not score.',
  [nahidaOff]: 'EM is preferred on Sands, Goblet, and Circlet. Dendro DMG Bonus Goblets and CRIT Circlets are close alternatives.',
  Klee: 'ATK% Sands and Pyro DMG Bonus Goblets are preferred. ATK% Goblets are an alternative. ER Sands receive partial credit.',
};
const supportBudget = name => name === 'Kaedehara Kazuha' || name === ventiSupport;
export const isBuildScoreCharacter = name => previews.some(([character]) => character === rankingCharacter(name));
export function characterBuildScoreLink(name, element, characterId) {
  const cryoTraveler = element === 'Cryo' && ['c-10000005-505','c-10000007-705'].includes(characterId);
  const title = cryoTraveler ? 'Cryo Traveler' : name === 'Cryo Traveler' ? '' : name === 'Kazuha' ? 'Kaedehara Kazuha' : name;
  return isBuildScoreCharacter(title) ? '#build-score?character=' + encodeURIComponent(title) : '';
}
export const leaderboardFavoriteOptions = Object.freeze(Object.fromEntries(previews.flatMap(([name]) =>
  (characterModes[name] ?? [[name, '']]).map(([id, mode]) => [id, {
    label: mode ? name + ' · ' + mode : name,
    character: name,
    mode,
  }])
)));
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
function qualityLabel(value,bands,tiers=cvTiers,variant='cv',displayValue=value) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  const score = Number(value);
  const index = bands ? bands.findIndex(min=>score>=min) : -1;
  const tier = tiers[index < 0 ? tiers.length-1 : index];
  const label = tier[0].toUpperCase()+tier.slice(1);
  return '<span class="ranking-score ranking-score--'+tier+' ranking-quality--'+variant+'" title="'+label+'" aria-label="'+formatPoints(displayValue)+', '+label+'">'+formatPoints(displayValue)+'</span>';
}
function localDetail(category,content,attributes,label) {
  return '<button type="button" class="ranking-detail-trigger ranking-metric-trigger" data-ranking-category="'+category+'" '+attributes+' aria-label="'+escapeHtml(label)+'" aria-expanded="false">'+content+'</button>';
}
function ayakaFreezeAttributes(row) {
  if (row.characterName !== 'Kamisato Ayaka' || row.teamType !== 'Freeze') return '';
  const base = row.stats?.['CRIT Rate'];
  if (base == null || !/^\d+(?:\.\d+)?%?$/.test(String(base).trim())) return '';
  const rate = Number(String(base).trim().replace(/%$/, ''));
  const resonance = 15;
  return ' data-freeze-base-cr="' + escapeHtml(rate) + '" data-freeze-resonance-cr="' + resonance + '" data-freeze-effective-cr="' + escapeHtml(Math.min(100, rate + resonance)) + '"';
}
function scoreLabel(row) {
  const relevant=row.statWeights ? Object.entries(row.statWeights).map(([stat,weight])=>`${stat} ${Math.round(weight*100)}%`).join(' · ') : previews.find(([name])=>name===row.characterName)?.[3]??'';
  const flat='';
  return localDetail('rv',qualityLabel(row.score,row.scoreVersion===3?scoreBands:row.scoreVersion===2?previousScoreBands:legacyScoreBands,scoreTiers,'rv',row.scoreVersion===3&&row.scoreModel!=='kazuha-support'?rvDisplayScore(row.score):row.score),'data-set-bonus-points="'+escapeHtml(row.setBonusPoints??'')+'" data-build-role="'+escapeHtml(row.buildRole??'')+'" data-team-type="'+escapeHtml(row.teamType??'')+'" data-substat-points="'+escapeHtml(row.substatPoints??'')+'" data-mainstat-points="'+escapeHtml(row.mainstatPoints??'')+'" data-substat-max-points="'+escapeHtml(row.substatMaxPoints??'')+'" data-mainstat-max-points="'+escapeHtml(row.mainstatMaxPoints??'')+'" data-em-points="'+escapeHtml(row.emPoints??'')+'" data-er-points="'+escapeHtml(row.erPoints??'')+'" data-score-model="'+escapeHtml(row.scoreModel??'')+'" data-em="'+escapeHtml(row.em??'')+'" data-er="'+escapeHtml(row.er??'')+'" data-score-version="'+escapeHtml(row.scoreVersion??'')+'" data-value="'+escapeHtml(row.score)+'" data-substat-rv="'+escapeHtml(row.substatRv??'')+'" data-mainstat-rv="'+escapeHtml(row.mainstatRv??'')+'" data-relevant="'+escapeHtml(relevant)+'" data-weight-note="'+escapeHtml(flat)+'"'+ayakaFreezeAttributes(row),'Roll Value details');
}
function critLabel(row) {
  return localDetail('cv',qualityLabel(row.cv,cvBands),'data-value="'+escapeHtml(row.cv??'')+'" data-crit-rate="'+escapeHtml(row.critRate??'')+'" data-crit-dmg="'+escapeHtml(row.critDmg??'')+'"','Crit Value details');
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
  return rows.map(row => {
    const player = `${rankingAvatar(row.playerAvatar ?? row.avatar)}<span class="ranking-player-name">${escapeHtml(row.playerName)}</span>`;
    const playerCell = /^p-[a-f0-9]{32}$/.test(row.playerId ?? '')
      ? `<a class="identity ranking-player-link" href="#players/${encodeURIComponent(row.playerId)}">${player}</a>`
      : `<span class="identity">${player}</span>`;
    return `<tr class="ranking-build-row ranking-rank--${rankStyle(row.rank)}" data-build-id="${escapeHtml(row.id)}">
      <td class="ranking-rank-cell"><button class="ranking-open-build" type="button" aria-label="Open ${escapeHtml(row.characterName)} build for ${escapeHtml(row.playerName)}" aria-haspopup="dialog">${escapeHtml(row.rank)}</button></td>
      <td class="ranking-player-cell">${playerCell}</td>
      <td class="ranking-weapon-cell"><span class="ranking-loadout"><span class="ranking-character-icons">${weaponLabel(row)}</span><span class="ranking-weapon-name">${escapeHtml(row.weaponName ?? '—')}</span></span></td>
      <td class="ranking-constellation-cell">${constellationLabel(row)}</td>
      <td class="ranking-artifact-cell">${artifactSetLabel(row)}</td>
      <td class="ranking-score-cell ranking-rv-cell">${scoreLabel(row)}</td>
      <td class="ranking-score-cell ranking-cv-cell">${critLabel(row)}</td>
    </tr>`;
  }).join('');
}
const pickerElements = { Pyro:'Fire', Hydro:'Water', Anemo:'Wind', Electro:'Electric', Dendro:'Grass', Cryo:'Ice', Geo:'Rock' };
function pickerElementButtons() {
  return '<button type="button" class="picker-element" data-picker-element="" aria-pressed="true">'+icon('globe')+'<span>All</span></button>'+Object.entries(pickerElements).map(([element,asset])=>`<button type="button" class="picker-element ranking-element--${element.toLowerCase()}" data-picker-element="${element.toLowerCase()}" aria-pressed="false" aria-label="${element}" title="${element}"><img src="${element==='Cryo'?'https://gi.yatta.moe/assets/UI/UI_Buff_Element_Ice.png':gameAsset('UI_Buff_Element_'+asset)}" alt="" width="24" height="24" data-fallback ${element==='Cryo'?'data-game-icon-fallback="assets/icons/cryo-fallback.svg"':''} referrerpolicy="no-referrer"><span>${element}</span></button>`).join('');
}
export function matchesPickerCharacter(name, element, query = '', selectedElement = '') {
  query = query.trim().toLowerCase();
  return (!selectedElement || element === selectedElement) && (name.includes(query) || element.includes(query));
}
const pageSize = 20;
function rankingEmptySlots(filled, offset) {
  const hiddenCell = classes => `<td class="${classes}"><span aria-hidden="true">—</span></td>`;
  return Array.from({length:Math.max(0,pageSize-filled)}, (_,i) => {
    const firstOnEmptyBoard = filled===0 && i===0;
    return `<tr class="ranking-empty-slot"${firstOnEmptyBoard?'':' aria-hidden="true"'}>
      <td class="ranking-rank-cell"><span aria-hidden="true">${offset+filled+i+1}</span></td>
      <td class="ranking-player-cell"><span class="ranking-empty-player">${firstOnEmptyBoard?'No ranked builds yet.':'<span aria-hidden="true">—</span>'}</span></td>
      ${hiddenCell('ranking-weapon-cell')}${hiddenCell('ranking-constellation-cell')}${hiddenCell('ranking-artifact-cell')}
      ${hiddenCell('ranking-score-cell ranking-rv-cell')}${hiddenCell('ranking-score-cell ranking-cv-cell')}
    </tr>`;
  }).join('');
}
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

function substatGlyph(stat, context = '') {
  const full = { EM:'Elemental Mastery', ER:'Energy Recharge', 'Flat ATK':'Flat ATK','Flat DEF':'Flat DEF','Flat HP':'Flat HP' };
  const title = Object.hasOwn(full, stat) ? full[stat] : stat;
  const tip = context ? title + ' · ' + context : title;
  const png = genshinStatIcon(title.replace(/^Flat /, ''));
  const glyph = png ? `<img width="21" height="21" alt="" aria-hidden="true" src="data:image/png;base64,${png}">` : `<span aria-hidden="true">${escapeHtml(stat)}</span>`;
  const qualifier = stat.endsWith('%') ? '%' : stat.startsWith('Flat ') ? '+' : '';
  return `<li><button type="button" class="ranking-stat-button" aria-label="${escapeHtml(tip)}" aria-expanded="false" data-ranking-stat="${escapeHtml(tip)}">${glyph}${qualifier ? `<small aria-hidden="true">${qualifier}</small>` : ''}</button></li>`;
}

function scoringFocus(rows, selected, demoProfile, scoreSets, rule, preview) {
  const names = { 'Elemental Mastery': 'EM', 'Energy Recharge': 'ER', HP: 'Flat HP', ATK: 'Flat ATK', DEF: 'Flat DEF' };
  const profile = demoProfile ?? (Object.hasOwn(rankingProfiles, selected) ? rankingProfiles[selected] : null);
  const sets = new Map();
  const sources = rows.some(row => row.statWeights && Object.keys(row.statWeights).length)
    ? rows : profile ? [{ statWeights: profile.weights, buildRole: profile.role, teamType: profile.mode, mainstatMaxPoints: profile.main }] : [];
  for (const row of sources) {
    const stats = Object.entries(row.statWeights ?? {})
      .filter(([, weight]) => Number.isFinite(Number(weight)) && Number(weight) > 0)
      .sort(([statA, weightA], [statB, weightB]) => Number(weightB) - Number(weightA) || statA.localeCompare(statB, 'en'))
      .map(([stat, weight]) => [Object.hasOwn(names, stat) ? names[stat] : stat, Number(weight)]);
    if (!stats.length) continue;
    const label = String(row.buildRole ?? '').trim();
    const mode = String(row.teamType ?? '').trim();
    const main = [20, 40].includes(Number(row.mainstatMaxPoints)) ? Number(row.mainstatMaxPoints) : supportBudget(selected) ? 40 : 20;
    const key = JSON.stringify([label, mode, main, stats]);
    if (!sets.has(key)) sets.set(key, { stats, label, mode, main });
  }
  const exact = sets.size > 0;
  if (!exact) {
    const focus = (Object.hasOwn(altFocus, selected) ? altFocus[selected] : undefined) ?? previews.find(([name]) => name === selected)?.[3];
    if (!focus) return '';
    sets.set(focus, { stats: focus.split(' · ').map(stat => [stat, null]), label: '', mode: '', main: supportBudget(selected) ? 40 : 20 });
  }
  const recommendedMain = profile ? `<div class="ranking-recommended-mains"><h4>Main stats</h4>
    <div class="ranking-recommended-slots">${['Sands','Goblet','Circlet'].map(slot => {
      const entries = profile.slots[slot] ?? [];
      const preferred = entries.filter(([, factor]) => factor === entries[0]?.[1]);
      return `<div class="ranking-recommended-slot ranking-stat-focus-row" data-ranking-stat-row><strong>${slot}</strong><div class="ranking-stat-group"><ul>${preferred.map(([stat]) => substatGlyph(stat)).join('')}</ul><span class="ranking-stat-tooltip" data-ranking-stat-tooltip aria-hidden="true" hidden></span></div></div>`;
    }).join('')}</div>
  </div>` : '';
  const compact = new Map();
  for (const slot of ['Sands','Goblet','Circlet']) {
    const choices = profile?.slots[slot] ?? [];
    for (const [stat, factor] of choices) {
      if (factor !== choices[0]?.[1]) break;
      if (!compact.has(stat)) compact.set(stat, { slots: [], substat: false });
      compact.get(stat).slots.push(slot);
    }
  }
  for (const { stats } of sets.values()) for (const [stat] of stats) {
    if (!compact.has(stat)) compact.set(stat, { slots: [], substat: false });
    compact.get(stat).substat = true;
  }
  const setIcons = (rule?.four ?? []).map(([id,name]) => {
    const points = scoreSets ? 'Counts for +4 RV in this leaderboard.' : 'Planned for +4 RV in this leaderboard.';
    const context = selected === ventiSupport ? 'Required for this ranking: 4-piece set. ' + points : points;
    return `<li><button type="button" class="ranking-stat-button ranking-set-requirement ranking-detail-trigger" data-ranking-category="artifacts" data-ranking-id="${id}" data-ranking-set-context="${escapeHtml(context)}" aria-label="View ${escapeHtml(name)} set bonuses" aria-expanded="false"><img width="21" height="21" src="${escapeHtml(gameAsset('UI_RelicIcon_' + id + '_4'))}" alt="" data-fallback referrerpolicy="no-referrer"></button></li>`;
  }).join('');
  const compactStats = `<div class="ranking-stat-group ranking-compact-stats" data-ranking-stat-row>
    <ul>${[...compact].map(([stat, { slots, substat }]) => substatGlyph(stat, [slots.length ? 'Main: ' + slots.join(', ') : '', substat ? 'Substat' : ''].filter(Boolean).join(' · '))).join('')}${setIcons}</ul>
    <span class="ranking-stat-tooltip" data-ranking-stat-tooltip aria-hidden="true" hidden></span>
  </div>`;
  return `<div class="ranking-stat-focus" aria-label="Leaderboard stats"><div class="ranking-recommended">
  ${compactStats}
  <div class="ranking-desktop-stats">${recommendedMain}
  ${[...sets.values()].map(({ stats, label }, i) =>
    `<div class="ranking-stat-focus-row" data-ranking-stat-row><strong>${escapeHtml(sets.size > 1 && label ? label : 'Substats')}</strong><div class="ranking-stat-group"><ul>${stats.map(([stat]) => substatGlyph(stat)).join('')}${i===0?setIcons:''}</ul><span class="ranking-stat-tooltip" data-ranking-stat-tooltip aria-hidden="true" hidden></span></div></div>`
  ).join('')}
  </div></div>
  <button type="button" class="ranking-notes-trigger" data-open-scoring-notes aria-haspopup="dialog" aria-controls="ranking-scoring-dialog"><span class="ranking-notes-icon" aria-hidden="true">i</span><span class="ranking-notes-label">How scoring works</span></button>
  <dialog id="ranking-scoring-dialog" class="ranking-scoring-explainer ranking-notes" aria-labelledby="ranking-scoring-heading">
    <div class="ranking-scoring-header">
      <h2 id="ranking-scoring-heading">How scoring works</h2>
      <form method="dialog"><button class="ranking-scoring-close" type="submit" aria-label="Close scoring guide" autofocus><span aria-hidden="true">×</span></button></form>
    </div>
    <div class="ranking-notes-body">
      <div class="ranking-note-card">
        <h3>What counts</h3>
        <p>Points mainly come from artifact stats. Equipped weapons, constellations, character level, talents, and the effects granted by a set do not affect RV.</p>
        ${scoreSets ? '<p>Only sets that fit this ranking mode count. A listed 4-piece set earns +4 RV. Each active, qualifying 2-piece bonus adds +2 RV, up to +4 RV total. A 4-piece bonus never stacks with its own 2-piece bonus.</p>' : ''}
        ${Object.hasOwn(mainStatNotes, selected) ? `<p>${escapeHtml(mainStatNotes[selected])}</p>` : ''}
      </div>
      ${rankingScoredSets(rule, scoreSets, preview)}
      ${[...sets.values()].map(({ stats, label, mode, main }) => `<div class="ranking-note-card ranking-scoring-profile">
        <h3>${label ? escapeHtml(label) : 'Score breakdown'}</h3>
        ${mode ? `<p class="ranking-notes-mode">${escapeHtml(mode)}</p>` : ''}
        <div class="ranking-notes-budget">
          <div><strong>${100-main}%</strong><span>Substats${selected === 'Kamisato Ayaka' ? ' + resonance' : ''}</span></div>
          <div><strong>${main}%</strong><span>Main stats</span></div>
        </div>
        ${profile ? `<h4>Main stats by slot</h4>
        <div class="ranking-notes-mainstats">${['Sands','Goblet','Circlet'].map(slot => `<div class="ranking-notes-slot"><strong>${slot}</strong><ul>${(profile.slots[slot] ?? []).map(([stat, factor]) => `<li><span>${escapeHtml(stat)}</span><strong aria-label="${Math.round(factor * 100)} percent of slot points">${Math.round(factor * 100)}%</strong></li>`).join('')}</ul></div>`).join('')}</div>
        <p>Percentages are the share of that slot’s main-stat points at max level. Unlisted main stats do not count.</p>` : '<p>Main-stat points come from the Sands, Goblet, and Circlet.</p>'}
        ${exact ? `<h4>Substat weights</h4><ul class="ranking-note-weights">${stats.map(([stat, weight]) => `<li><span>${escapeHtml(stat)}</span><strong>×${formatPoints(weight)}</strong></li>`).join('')}</ul><p>Unlisted stats do not count.</p>` : ''}
      </div>`).join('')}
    </div>
  </dialog></div>`;
}

function rankingScoredSets(rule, enabled, preview) {
  if (!rule) return '';
  const badges = rule.four.map(([id,name]) => `<span class="ranking-set-badge"><img width="23" height="23" src="${escapeHtml(gameAsset('UI_RelicIcon_' + id + '_4'))}" alt="" loading="lazy" data-fallback referrerpolicy="no-referrer"><span>${escapeHtml(name)}</span></span>`).join('');
  return `<section class="ranking-note-card ranking-scored-sets" aria-labelledby="ranking-scored-sets-heading">
    <h3 id="ranking-scored-sets-heading">${enabled?'Scored sets':'Scored sets · Preview'}${preview?' <span class="ranking-scored-sets-mock">(test builds)</span>':''}</h3>
    <div><span class="ranking-set-points">4‑piece · +4 RV</span><div class="ranking-set-badges">${badges}</div></div>
    ${rule.two.length?`<div><span class="ranking-set-points">2‑piece · +2 RV each</span><span class="ranking-set-types">${escapeHtml(rule.two.join(' · '))}</span></div>`:''}
  </section>`;
}
export function buildScorePage(rows = [], selected = '', total = rows.length, offset = 0, preview, includePreview = false, setScoringEnabled = false) {
  const isPreviewName = name => (includePreview || preview) && name === 'Vodyanitsa';
  const url = (name, start = 0, explicitMode = false) => name ? '#build-score?' + new URLSearchParams({character:name,...(explicitMode && name === 'Cryo Traveler' ? {mode:'dps'} : {}),...(isPreviewName(name) ? {demo:'vodyanitsa'} : {}),offset:String(start)}).toString() : '#build-score';
  const selectedCharacter = rankingCharacter(selected);
  const pickerOptions = includePreview || preview ? [...previews, ['Vodyanitsa','Vodyanitsa','Hydro']] : previews;
  const [, selectedAsset, selectedElement] = pickerOptions.find(([name]) => name === selectedCharacter) ?? [];
  const selectedSplash = selectedAsset && gameAsset('UI_Gacha_AvatarImg_' + selectedAsset);
  const characterPortrait = (name, asset) => {
    // Skirk's circular profile badge isn't her portrait.
    if (name === 'Skirk') return gameAsset('UI_AvatarIcon_SkirkNew');
    return rows.find(row => row.characterName === name && isGameAsset(row.characterArtwork))?.characterArtwork
      ?? (asset ? gameAsset('UI_AvatarIcon_' + asset) : '');
  };
  const portraitMarkup = (name, asset, size, className = '', lazy = false) => {
    const img = (src, css = '') => `<img${css ? ' class="' + css + '"' : ''}
      src="${escapeHtml(src ?? '')}" alt="" width="${size}" height="${size}"${lazy ? ' loading="lazy"' : ''} data-fallback referrerpolicy="no-referrer">`;
    if (name === 'Cryo Traveler') {
      return `<span class="ranking-split-portrait${className ? ' ' + className : ''}" aria-hidden="true">
        ${img(gameAsset('UI_AvatarIcon_PlayerBoy'), 'ranking-traveler-half ranking-traveler-half--left')}
        ${img(gameAsset('UI_AvatarIcon_PlayerGirl'), 'ranking-traveler-half ranking-traveler-half--right')}
      </span>`;
    }
    const source = characterPortrait(name, asset);
    return source ? img(source, className) : '';
  };
  const modes = Object.hasOwn(characterModes, selectedCharacter) ? characterModes[selectedCharacter] : null;
  const modeTabs = modes ? `<nav class="ranking-mode-tabs" aria-label="${escapeHtml(selectedCharacter)} leaderboard mode">
    ${modes.map(([id,label]) => `<a class="button" href="${url(id, 0, true)}" ${selected === id ? 'aria-current="page"' : ''}>${escapeHtml(label)}</a>`).join('')}
  </nav>` : '';
  const renderPicker = picker => {
    const pickerId = picker === 'dialog' ? 'character-filter-dialog' : 'character-filter-' + picker;
    return `<${picker} class="character-filter-dialog${picker === 'dialog' ? '' : picker === 'aside' ? ' panel ranking-desktop-picker' : ' panel character-leaderboard-picker'}" id="${pickerId}" data-leaderboard-picker aria-labelledby="${pickerId}-title">
    <div class="character-filter-controls"><div class="character-filter-header"><div class="picker-title"><h2 id="${pickerId}-title" tabindex="-1">Choose a character</h2></div>${picker === 'dialog' ? '<form method="dialog"><button class="button character-filter-close" aria-label="Close character filter" type="submit"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></form>' : ''}</div>
    <label class="character-filter-search">${icon('search')}<input type="search" placeholder="Search characters…" aria-label="Search characters" autocomplete="off"></label>
    <div class="picker-elements" role="group" aria-label="Filter by element">${pickerElementButtons()}</div>
    <div class="picker-list-heading"><span>Available rankings</span><span class="picker-count" role="status">${pickerOptions.length} characters</span></div></div>
    <div class="picker-scroll"><div data-leaderboard-favorites hidden></div><nav class="build-ranking-filters character-filter-grid" aria-label="Leaderboard categories">
  ${[...pickerOptions].sort(compareRankingRelease).map(([name,asset,element])=>`<div class="build-ranking-filter-group" data-board-option="${escapeHtml(name)}" data-character-option="${escapeHtml(name.toLowerCase())}"${name === 'Cryo Traveler' ? ' data-character-aliases="aether lumine"' : ''} data-element="${escapeHtml(element.toLowerCase())}"><a class="build-ranking-filter ranking-element--${element.toLowerCase()}" href="${url(name)}" aria-label="${name}${isPreviewName(name) ? ' (Preview)' : ''}" title="${name}${isPreviewName(name) ? ' (Preview)' : ''}" ${selectedCharacter===name?'aria-current="true"':''}><span class="picker-portrait">${portraitMarkup(name, asset, 44, '', true)}</span><span class="build-ranking-name">${escapeHtml(name)}${isPreviewName(name) ? ' <small class="picker-preview-tag" aria-hidden="true">Preview</small>' : ''}</span><span class="picker-selected-mark" aria-hidden="true">✓</span></a></div>`).join('')}
  </nav>
    <div class="character-filter-empty" hidden><span>${icon('search')}</span><strong>No matching characters</strong><p>Try a different name or element.</p><button class="button" type="button" data-picker-reset>Clear filters</button></div></div>
  </${picker}>`;
  };
  return `<div class="page-heading"><h1>Character Leaderboards</h1><p>Compare builds for the same character using role-specific Roll Value scores.</p>${preview ? '<p class="eyebrow"><strong>Preview only · 50 fictional players</strong> · Not a real leaderboard</p>' : ''}</div>
  <div class="build-ranking-layout${selected ? ' character-rankings-selected' : ''}">
  ${selected ? renderPicker('aside') + renderPicker('dialog') : renderPicker('section')}
  ${selected ? `<section class="panel details build-ranking-results" data-element="${escapeHtml(selectedElement ?? '')}"><div class="ranking-toolbar ranking-character-header"${selectedSplash ? ` style="--ranking-artwork:url('${escapeHtml(selectedSplash)}')"` : ''}><div><div class="ranking-character-meta"><div class="leaderboard-title-line"><h2>${escapeHtml(selectedCharacter)}</h2>${preview ? '' : `<span data-board-like-slot="${escapeHtml(selected)}"></span>`}</div>${modeTabs}${selected === ventiSupport ? '<p>Requires 4-piece Viridescent Venerer.</p>' : ''}<div class="ranking-filter-actions"><button type="button" class="button character-filter-trigger" aria-haspopup="dialog" aria-controls="character-filter-dialog" aria-label="Change character, currently ${escapeHtml(selectedCharacter)}">${portraitMarkup(selectedCharacter, selectedAsset, 22, 'ranking-switch-portrait')}<span class="ranking-switch-label">Change character</span></button></div></div>${scoringFocus(rows, selected, preview?.profile, setScoringEnabled || Boolean(preview), preview?.setRules ?? (Object.hasOwn(rankingSetRules, selected) ? rankingSetRules[selected] : null), preview)}</div></div><div class="table-wrap"><table class="ranking-table"><colgroup><col class="ranking-col-rank"><col class="ranking-col-player"><col class="ranking-col-character ranking-col-weapon"><col class="ranking-col-cons"><col class="ranking-col-artifact"><col class="ranking-col-value ranking-col-rv"><col class="ranking-col-value ranking-col-cv"></colgroup><thead><tr><th scope="col" class="ranking-rank-cell">Rank</th><th scope="col" class="ranking-player-cell">Player</th><th scope="col" class="ranking-weapon-cell">Weapon</th><th scope="col" class="ranking-constellation-cell" title="Constellation">Cons.</th><th scope="col" class="ranking-artifact-cell" title="Active 2-piece or 4-piece artifact sets">Artifact Set</th><th scope="col" class="ranking-score-cell ranking-rv-cell" title="Roll Value score">RV Score</th><th scope="col" class="ranking-score-cell ranking-cv-cell" title="Artifact Crit Value">Crit Value</th></tr></thead><tbody>${buildScoreRows(rows)}${rankingEmptySlots(rows.length, offset)}</tbody></table></div>${rankingPager(start => url(selected, start, true), total, offset)}</section>` : ''}</div>`;
}

const connectedCharacterPickers = new WeakSet();

export function replaceRankingResults(root, markup) {
  const panel = root.querySelector('.build-ranking-results');
  const picker = root.querySelector('.ranking-desktop-picker');
  const mobile = root.querySelector('#character-filter-dialog');
  if (!panel || !picker || !mobile) return false;
  const draft = document.createElement('template');
  draft.innerHTML = markup;
  const nextPanel = draft.content.querySelector('.build-ranking-results');
  const nextMobile = draft.content.querySelector('#character-filter-dialog');
  const nextPicker = draft.content.querySelector('.ranking-desktop-picker');
  if (!nextPanel || !nextMobile || !nextPicker) return false;
  const key = link => link.closest('[data-character-option]').dataset.characterOption;
  const previousLinks = [...picker.querySelectorAll('a.build-ranking-filter')];
  const nextLinks = [...nextPicker.querySelectorAll('a.build-ranking-filter')];
  if (previousLinks.length !== nextLinks.length || previousLinks.some((link,i) => key(link) !== key(nextLinks[i]))) return false;
  const focused = document.activeElement;
  const restoreChangeButton = panel.contains(focused) && focused.matches('.character-filter-trigger');
  const scrollY = window.scrollY;
  for (const [i,link] of previousLinks.entries()) {
    if (nextLinks[i].hasAttribute('aria-current')) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  root.querySelector('#ranking-card-dialog')?.remove();
  nextPanel.classList.add('ranking-swap-in');
  panel.replaceWith(nextPanel);
  mobile.replaceWith(nextMobile);
  if (restoreChangeButton) nextPanel.querySelector('.character-filter-trigger')?.focus({preventScroll:true});
  if (window.scrollY !== scrollY) window.scrollTo({top:scrollY, behavior:'instant'});
  return true;
}

export function connectCharacterFilter(root) {
  connectRankingStatTips(root);
  const scoringDialog = root.querySelector('#ranking-scoring-dialog');
  const scoringTrigger = root.querySelector('[data-open-scoring-notes]');
  if (scoringDialog && scoringTrigger) {
    scoringTrigger.addEventListener('click', () => {
      if (!scoringDialog.open) {
        scoringDialog.showModal();
        scoringDialog.querySelector('.ranking-notes-body').scrollTop = 0;
      }
    });
    let pressedOutside = false;
    const outsideDialog = event => {
      const { left, right, top, bottom } = scoringDialog.getBoundingClientRect();
      return event.target === scoringDialog &&
        (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom);
    };
    scoringDialog.addEventListener('pointerdown', event => { pressedOutside = outsideDialog(event); });
    scoringDialog.addEventListener('click', event => {
      if (pressedOutside && outsideDialog(event)) scoringDialog.close();
      pressedOutside = false;
    });
  }
  for (const picker of root.querySelectorAll('[data-leaderboard-picker]')) {
    if (connectedCharacterPickers.has(picker)) continue;
    connectedCharacterPickers.add(picker);
    connectPicker(picker, picker.matches('dialog') ? root.querySelector('.character-filter-trigger') : null);
  }
}

function connectRankingStatTips(root) {
  for (const row of root.querySelectorAll('[data-ranking-stat-row]')) {
    const tip = row.querySelector('[data-ranking-stat-tooltip]');
    let active = null, pinned = null;
    const show = button => {
      active?.setAttribute('aria-expanded', 'false');
      active = button;
      tip.hidden = !button;
      if (!button) return;
      button.setAttribute('aria-expanded', 'true');
      tip.textContent = button.dataset.rankingStat;
      const group = tip.parentElement.getBoundingClientRect();
      const bounds = button.getBoundingClientRect();
      const right = Math.max(0, Math.min(group.width, document.documentElement.clientWidth - group.left - 8) - tip.offsetWidth);
      const left = Math.max(0, Math.min(right, bounds.left - group.left + (bounds.width - tip.offsetWidth) / 2));
      tip.style.left = left + 'px';
    };
    if (row.classList.contains('ranking-compact-stats')) {
      row.querySelector('ul').addEventListener('scroll', () => { pinned = null; show(null); }, { passive: true });
    }
    for (const button of row.querySelectorAll('[data-ranking-stat]')) {
      button.addEventListener('pointerenter', event => { if (!pinned && event.pointerType === 'mouse') show(button); });
      button.addEventListener('pointerleave', event => { if (!pinned && event.pointerType === 'mouse' && active === button) show(null); });
      button.addEventListener('focus', () => { if (!pinned && button.matches(':focus-visible')) show(button); });
      button.addEventListener('blur', () => { if (pinned === button) pinned = null; if (active === button) show(null); });
      button.addEventListener('click', () => { pinned = pinned === button ? null : button; show(pinned); });
      button.addEventListener('keydown', event => { if (event.key === 'Escape') { pinned = null; show(null); } });
    }
  }
}

function connectPicker(dialog, trigger) {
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
      const names = [option.dataset.characterOption, ...(option.dataset.characterAliases?.split(' ') ?? [])];
      option.hidden = !names.some(name => matchesPickerCharacter(name, option.dataset.element, search.value, selectedElement));
      if (!option.hidden) matches++;
    }
    for (const button of elements) button.setAttribute('aria-pressed', String(button.dataset.pickerElement === selectedElement));
    count.textContent = matches + (matches === 1 ? ' character' : ' characters');
    empty.hidden = matches > 0;
    dialog.toggleAttribute('data-picker-filtered', Boolean(selectedElement || search.value.trim()));
    scroller.scrollTop = 0;
  };
  const reset = () => { search.value = ''; selectedElement = ''; filter(); };
  trigger?.addEventListener('click', () => {
    reset();
    dialog.showModal();
    dialog.querySelector("h2").focus({preventScroll:true});
    const current = dialog.querySelector('[aria-current="true"]');
    current?.scrollIntoView({block:"nearest", inline:"nearest"});
  });
  for (const button of elements) button.addEventListener('click', () => {
    selectedElement = selectedElement === button.dataset.pickerElement ? "" : button.dataset.pickerElement;
    filter();
  });
  dialog.querySelector('[data-picker-reset]').addEventListener('click', () => { reset(); search.focus(); });
  search.addEventListener('input', filter);
  if (!trigger) return; // The landing picker stays inline and needs no dialog behavior.
  dialog.addEventListener('close', () => { if (trigger.isConnected) trigger.focus({preventScroll:true}); });
  dialog.addEventListener('click', event => {
    if (event.target.closest('a.build-ranking-filter')) dialog.close();
    else if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
}
