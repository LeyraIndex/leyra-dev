const block = (kind = 'line') => `<span class="skeleton-shape skeleton-${kind}"></span>`;
const repeat = (count, render) => Array.from({ length: count }, render).join('');
const shell = (className, content) => `<div class="skeleton-shell ${className}" aria-hidden="true">${content}</div>`;
const lines = () => `${block('title')}${block()}${block('short')}`;

export function gameTiles() {
  return repeat(24, () => shell('game-tile', `${block('icon')}<span class="game-tile-copy skeleton-copy">${block()}${block('short')}</span>`));
}

export function previewTiles() {
  return repeat(6, () => shell('skeleton-preview', `${block('portrait')}${block('short')}`));
}

export function accountSkeleton() {
  return shell('skeleton-account', `${block('avatar')}<div class="skeleton-copy">${block()}${block('short')}</div>`);
}

const heading = () => `<div class="page-heading skeleton-copy">${lines()}</div>`;
const filters = (count = 3) => `<div class="skeleton-filters">${repeat(count, () => block('filter'))}</div>`;
const rows = (count = 5) => repeat(count, () => `<div class="panel skeleton-list-row">${block('avatar')}<div class="skeleton-copy">${block()}${block('short')}</div></div>`);
const tiles = (count = 8) => `<div class="skeleton-tile-grid">${repeat(count, () => `<div class="panel skeleton-preview">${block('portrait')}${block('short')}</div>`)}</div>`;
const story = () => `<div class="panel skeleton-story skeleton-copy">${lines()}${block()}${block()}${block('short')}</div>`;

export function listSkeleton(kind = 'rows', count = 5) {
  return shell('', kind === 'cards'
    ? `<div class="skeleton-list-grid">${rows(count)}</div>`
    : `<div class="skeleton-list">${rows(count)}</div>`);
}

export function achievementSkeletonParts(detail) {
  const text = value => `<span class="achievement-skeleton-text">${value}</span>`;
  const summary = `<section class="panel details achievement-overview">
    <div class="achievement-title"><div><h2>${detail ? block('achievement-mini-icon') : ''}${text(detail ? 'Wonders of the World' : 'Overall progress')}</h2>
      <p>${text(detail ? '0 of 100 completed · 100 remaining' : '0 of 1500 completed · 1500 remaining')}</p></div><strong>${text('0%')}</strong></div>
    <div class="achievement-progress">${block('achievement-bar')}</div>
    <dl class="achievement-metrics">${['Earned Primogems','Remaining Primogems',...detail ? [] : ['Completed categories']].map((label,i) =>
      `<div><dt>${text(label)}</dt><dd>${i===2 ? text('0 / 65') : `<span class="achievement-gems">${block('achievement-mini-icon')}${text(i===0 ? '0' : '1,500')}</span>`}</dd></div>`).join('')}</dl>
  </section>`;
  const results = detail
    ? `<div class="achievement-list">${repeat(8, () => `<article class="panel achievement-chain">
        <div class="achievement-stage"><span class="achievement-skeleton-check">${block('achievement-mini-icon')}</span>
          <div class="achievement-stage-copy"><strong>${block('short')}</strong><span>${block()}</span></div>
          <div class="achievement-stage-meta">${block('achievement-meta')}</div></div></article>`)}</div>`
    : `<div class="achievement-grid">${repeat(12, () => `<article class="panel achievement-category achievement-skeleton-card">
        <div class="achievement-title"><div class="achievement-skeleton-card-title">${block('achievement-emblem')}<strong>${text('Wonders of the World')}</strong></div></div>
        <p>${block('achievement-count')}</p><div class="achievement-progress">${block('achievement-bar')}</div><p>${block('achievement-gems')}</p>
      </article>`)}</div>`;
  return { summary, results };
}

export function achievementSkeleton(detail, { guest = true, preview = false } = {}) {
  const sidebar = detail ? `<aside class="panel achievement-category-sidebar">
    <div class="achievement-skeleton-category-title">${block('short')}</div>
    <div class="achievement-skeleton-category-links">${repeat(14, () =>
      `<div>${block('achievement-mini-icon')}${block('short')}</div>`)}</div></aside>` : '';
  const { summary, results } = achievementSkeletonParts(detail);
  const filters = `<div class="achievement-filters">
    ${block('achievement-search')}${block('achievement-status')}${block('achievement-options')}
    ${detail ? block('achievement-actions') : ''}</div>`;
  // The text is hidden; it preserves the exact wrapping of the guest notice.
  const note = (guest || preview) ? `<div class="achievement-storage-note achievement-skeleton-storage">
    <span>${guest ? 'Progress is saved in this browser only. Sign in and link a Genshin UID to sync it across devices.' :
    'Progress is saved in this browser only. Account sync is unavailable on this preview.'}</span>
    ${guest ? '<span class="button">Sign in</span>' : ''}</div>` : '';
  return `<div class="skeleton-shell achievement-content${detail ? ' achievement-category-layout' : ''}" aria-hidden="true">
    ${sidebar}<div class="achievement-main">${note}${summary}${filters}${results}</div></div>`;
}

export function achievementPageSkeleton(detail, options) {
  return `<section class="achievement-tracker"><header class="page-heading"><h1>Achievements</h1></header>
    ${achievementSkeleton(detail, options)}</section>`;
}

export function pageSkeletonKind(section, detail, gamePage) {
  if (gamePage) return detail ? 'game-detail' : 'directory';
  switch (section) {
    case '': case 'home': return 'homepage';
    case 'players': return detail ? 'player' : 'player-directory';
    case 'builds': case 'saved': return 'build';
    case 'users': case 'myprofile': return 'public-profile';
    case 'profileedit': case 'settings': case 'admin': return 'settings';
    case 'achievements': return detail ? 'achievement-detail' : 'achievements';
    case 'leaderboards': return detail ? 'ranking' : 'catalogue';
    case 'build-score': return 'ranking';
    case 'my-collection': return 'collection';
    case 'announcements': case 'changelog': return detail ? 'article' : 'announcements';
    case 'support': return 'support';
    case 'about': return 'article';
    default: return 'generic';
  }
}

function skeletonStat(value = '100%') {
  return `<div><dt><svg class="skeleton-shape" aria-hidden="true"></svg><span class="skeleton-card-stat-label">&nbsp;</span></dt><dd class="skeleton-card-stat-value" style="--skeleton-value:${value}">&nbsp;</dd></div>`;
}

export function buildCardSkeleton() {
  const skill = '<span class="card-skill skeleton-shape"></span>';
  return `<div class="build-card-frame skeleton-build-frame" aria-hidden="true"><article class="personal-card skeleton-personal-card">
    <div class="card-character">
      ${block('card-art')}
      <div class="card-character-info">
        <p class="card-element">&nbsp;</p><h2 class="skeleton-uid-label">&nbsp;</h2>
        <div class="card-vitals"><span>&nbsp;</span><span>&nbsp;</span></div>
      </div>
      <div class="card-constellations">${skill.repeat(6)}</div>
      <div class="card-talents">${skill.repeat(3)}</div>
    </div>
    <div class="card-loadout">
      <div class="card-weapon"><span class="card-weapon-icon skeleton-shape"></span><div><strong class="skeleton-uid-label">&nbsp;</strong><p class="skeleton-uid-label">&nbsp;</p></div></div>
      <dl class="card-stats">${repeat(8, () => skeletonStat('4rem'))}</dl>
      <div class="card-loadout-summary"><ul class="card-sets"><li><svg class="skeleton-shape"></svg><span class="skeleton-uid-label">&nbsp;</span></li></ul><p class="card-loadout-cv"><strong class="skeleton-uid-label">&nbsp;</strong></p></div>
    </div>
    <div class="card-equipment"><div class="card-equipment-heading"><strong class="skeleton-uid-label">&nbsp;</strong></div>
      ${repeat(5, () => `<section class="card-artifact"><span class="card-artifact-icon skeleton-shape"></span><div class="card-artifact-body">
        <div class="card-artifact-main"><span class="skeleton-uid-label">&nbsp;</span></div>
        <dl class="card-substats">${repeat(4, () => skeletonStat('3.2ch'))}</dl>
        <span class="card-artifact-cv skeleton-uid-label">&nbsp;</span>
      </div></section>`)}
    </div>
    <span class="card-footer-brand skeleton-uid-label">&nbsp;</span><footer class="personal-card-foot"><span class="skeleton-uid-label">&nbsp;</span><span class="skeleton-uid-label">&nbsp;</span></footer>
  </article></div>`;
}

export function profileBuildSkeleton() {
  return `<div class="build-switcher" aria-hidden="true"></div><div id="build-card-view" aria-hidden="true">${buildCardSkeleton()}</div>
    <div class="actions card-actions skeleton-build-actions" aria-hidden="true">${repeat(4, () => '<span class="button build-action-icon skeleton-uid-label">&nbsp;</span>')}</div>
    <div class="panel details artifact-analysis skeleton-build-analysis" aria-hidden="true"><span class="skeleton-shape"></span></div>`;
}

function endgameSkeleton() {
  return `<section class="endgame"><div class="endgame-grid">${[3,3,2].map((count,index) =>
    `<article class="endgame-card"><h3><span class="endgame-icon skeleton-shape"></span><span class="skeleton-uid-label">&nbsp;</span></h3>
      <dl class="facts">${repeat(count, row => `<div${index === 2 && row === 0 ? ' class="skeleton-endgame-medal-row"' : ''}>
        <dt class="skeleton-uid-label">&nbsp;</dt><dd class="skeleton-uid-label">&nbsp;</dd></div>`)}</dl></article>`
  ).join('')}</div></section>`;
}

function uidProfileSkeleton() {
  return shell('skeleton-uid-page', `<div class="uid-profile-toolbar skeleton-uid-toolbar">${block('updated')}</div>
    <section class="panel details">
      <div class="uid-banner has-namecard skeleton-player">
        <span class="uid-namecard-back skeleton-uid-back skeleton-shape"></span>
        <div class="skeleton-uid-actions">${block('dot')}${block('dot')}</div>
        <div class="uid-profile-header"><div class="uid-profile-identity">${block('profile-avatar')}<div class="skeleton-copy">${block('title')}${block('short')}${block()}</div></div></div>
        <div class="uid-profile-stats">${repeat(4, () => `<div><span class="uid-stat-icon skeleton-shape"></span><strong class="skeleton-uid-label">&nbsp;</strong><span class="skeleton-uid-label">&nbsp;</span></div>`)}</div>
      </div>
      ${endgameSkeleton()}
      <div class="build-section-heading skeleton-uid-build-heading"><h2 class="skeleton-uid-label">&nbsp;</h2><span class="current-builds-toggle skeleton-uid-label">&nbsp;</span></div>
      <div class="profile-character-strip skeleton-uid-strip"><nav class="character-selector">${repeat(18, () => `<span class="portrait-choice"><span class="portrait-frame"><span class="selector-image skeleton-shape"></span></span><span class="skeleton-uid-label">&nbsp;</span></span>`)}</nav></div>
      <p></p>${profileBuildSkeleton()}
    </section>`);
}

export function collectionGridSkeleton() {
  return repeat(18, () => `<article class="collection-character" aria-hidden="true">
    <div class="collection-card-detail"><span class="collection-portrait skeleton-shape"></span><span class="skeleton-shape skeleton-collection-name"></span></div>
  </article>`);
}

function collectionPageSkeleton(back) {
  const shape = cls => `<span class="skeleton-shape skeleton-collection-${cls}"></span>`;
  return shell('skeleton-collection-page', `${back}
    <div class="collection-toolbar">
      <div class="collection-heading"><div>${shape('title')}${shape('caption')}</div><div class="collection-heading-actions">${shape('button')}${shape('button')}</div></div>
      <div class="collection-nav">${shape('tabs')}${shape('caption')}</div>
      <div class="collection-controls">
        <div class="collection-search-tools">${shape('search')}${shape('filter-button')}</div>
        <div class="collection-character-facets">
          <div class="collection-element-filters">${repeat(8, () => shape('facet'))}</div>
          <div class="collection-rarity-filters">${repeat(3, () => shape('facet'))}</div>
        </div>
        ${shape('owned')}
      </div>
      <div class="collection-sync">${shape('caption')}</div>
    </div>
    <div class="collection-grid" data-collection-section="characters">${collectionGridSkeleton()}</div>`);
}

export function pageSkeleton(kind, { withBack = true } = {}) {
  const back = withBack ? block('back') : '';
  switch (kind) {
    case 'homepage':
      return shell('leyra-home skeleton-home', `
        <section class="home-hero"><div class="home-hero-copy">${block('title')}${block()}${block('search')}</div></section>
        <section class="home-dispatch"><header class="home-editorial-heading">${block('short')}${block('title')}</header>
          <div class="home-entry-grid"><div class="home-featured-entry"><div class="skeleton-copy">${block('short')}${block('title')}${block()}${block('short')}</div></div>
            <ul class="home-route-stack">${repeat(3, () => `<li><div class="home-row-link">${block('dot')}<div class="skeleton-copy">${block()}${block('short')}</div></div></li>`)}</ul>
          </div>
        </section><div class="home-directory-grid">${[3,4].map((count,index) => `<section class="home-directory home-directory-${index ? 'progress' : 'database'}">
          <div class="home-directory-head">${block('title')}</div><ul class="home-directory-items">${repeat(count, () => `<li><div class="home-row-link">${block('dot')}<div class="skeleton-copy">${block()}${block('short')}</div></div></li>`)}</ul>
        </section>`).join('')}</div>
        <section class="home-updates">${block('title')}${story()}</section>`);
    case 'player-directory':
      return shell('', `${back}${heading()}${filters(2)}<div class="skeleton-list-grid">${rows(8)}</div>`);
    case 'build':
      return shell('', `${back}${heading()}<div class="panel skeleton-build">${block('art')}<div class="skeleton-copy">${lines()}${block()}${block('short')}</div></div>${tiles(5)}`);
    case 'collection':
      return collectionPageSkeleton(back);
    case 'ranking':
      return shell('', `${back}${heading()}${filters(3)}<div class="skeleton-list">${rows(8)}</div>`);
    case 'catalogue':
      return shell('', `${back}${heading()}${filters(2)}${tiles(12)}`);
    case 'achievements':
    case 'achievement-detail':
      return '<span class="back achievement-skeleton-back" aria-hidden="true"><span>←</span> Back</span>' +
        achievementPageSkeleton(kind === 'achievement-detail');
    case 'settings-layout':
      return shell('settings-loading', `${back}${heading()}
        <div class="settings-layout settings-redesign"><div class="panel settings-sidebar">${repeat(4, () => block('filter'))}</div>
        <div class="settings-workspace"><header class="settings-section-heading"><span class="settings-section-icon">${block('avatar')}</span><div class="skeleton-copy">${lines()}</div></header>
        <div class="settings-group-grid has-columns">${story()}${story()}</div></div></div>`);
    case 'settings':
      return shell('', `${back}${heading()}<div class="skeleton-settings-layout"><div class="panel skeleton-story skeleton-copy">${lines()}${block('short')}</div>${story()}</div>`);
    case 'support':
    case 'announcements':
      return shell('', `${back}${heading()}<div class="skeleton-list">${rows(4)}</div>`);
    case 'article':
      return shell('', `${back}${heading()}${story()}`);
    case 'directory':
      return shell('', `${back}<div class="page-heading game-heading">${block('title')}</div><div class="skeleton-filters">${repeat(5, () => block('filter'))}</div><div class="game-grid">${gameTiles()}</div>`);
    case 'game-detail':
      return shell('', `${back}<div class="game-detail"><section class="game-banner">${block('art')}<div class="skeleton-copy">${lines()}${block()}${block('short')}</div></section></div>`);
    case 'player':
      return uidProfileSkeleton();
    case 'public-profile':
      return shell('', `${back}<div class="user-cover"><div class="user-cover-content">${block('profile-avatar')}<div class="user-identity skeleton-copy">${block('title')}${block('short')}</div></div></div>`);
    default:
      return shell('', `${back}${heading()}${story()}`);
  }
}

/* Mirror the selected leaderboard shell without pulling in artwork or fake scores. */
export function buildScoreSkeleton(selected, markup) {
  if (markup) return rankingLayoutSkeleton(markup,selected);
  const back = '<div class="ranking-skeleton-back skeleton-shape" aria-hidden="true"></div>';
  if (!selected) return pageSkeleton('ranking',{withBack:false});
  const picker = `<aside class="panel ranking-desktop-picker ranking-skeleton-picker" aria-hidden="true">${block('short')}${block('filter')}<div>${repeat(8, () => block('filter'))}</div>${repeat(14, () => block('line'))}</aside>`;
  const header = `<div class="ranking-toolbar ranking-character-header ranking-skeleton-header"><div class="skeleton-copy">${block('title')}${block('filter')}<div class="ranking-skeleton-stats">${repeat(3, () => block('filter'))}</div>${block('short')}</div></div>`;
  const columns = ['rank','player','weapon','constellation','artifact','rv','cv'];
  const sample = value => columns.map(c => `<${value} class="ranking-${c}-cell ${c === 'rv' ? 'ranking-score-cell ranking-rv-cell' : c === 'cv' ? 'ranking-score-cell ranking-cv-cell' : ''}">${block(c === 'player' ? 'short' : 'line')}</${value}>`).join('');
  return back + `<div class="page-heading ranking-skeleton-heading" aria-hidden="true"><h1><span class="skeleton-shape">Character Leaderboards</span></h1><p><span class="skeleton-shape">Compare builds for the same character using role-specific Roll Value scores.</span></p></div>
    <div class="build-ranking-layout character-rankings-selected" aria-hidden="true">${picker}<section class="panel details build-ranking-results">${header}<div class="table-wrap"><table class="ranking-table"><colgroup><col class="ranking-col-rank"><col class="ranking-col-player"><col class="ranking-col-character ranking-col-weapon"><col class="ranking-col-cons"><col class="ranking-col-artifact"><col class="ranking-col-value ranking-col-rv"><col class="ranking-col-value ranking-col-cv"></colgroup><thead><tr>${sample('th')}</tr></thead><tbody>${repeat(20, () => '<tr>'+sample('td')+'</tr>')}</tbody></table></div></section></div>`;
}

/* Reuse the real heading, picker, breakpoints and table shell, without loading assets. */
function rankingLayoutSkeleton(markup,selected) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  const fragment = template.content;
  fragment.querySelector('dialog.character-filter-dialog')?.remove();
  const body = fragment.querySelector('.ranking-table tbody');
  if (body) body.innerHTML = repeat(20, i => `<tr class="ranking-build-row ranking-loading-row"><td class="ranking-rank-cell"><button class="ranking-open-build" type="button">${i + 1}</button></td><td class="ranking-player-cell"><span class="identity"><span class="avatar skeleton-shape"></span><span class="ranking-player-name skeleton-shape" style="width:${50 + (i * 13) % 46}px"></span></span></td><td class="ranking-weapon-cell"><span class="ranking-loadout"><span class="ranking-loading-gear skeleton-shape"></span><span class="ranking-loading-word skeleton-shape"></span></span></td><td class="ranking-constellation-cell"><span class="ranking-loading-number skeleton-shape"></span></td><td class="ranking-artifact-cell"><span class="ranking-loading-gear skeleton-shape"></span></td><td class="ranking-score-cell ranking-rv-cell"><span class="ranking-loading-number skeleton-shape"></span></td><td class="ranking-score-cell ranking-cv-cell"><span class="ranking-loading-number skeleton-shape"></span></td></tr>`);
  for (const node of fragment.querySelectorAll('[src],[srcset],[href],[id],[aria-controls],[aria-labelledby],[data-fallback]')) {
    for (const attr of ['src','srcset','href','id','aria-controls','aria-labelledby','data-fallback']) node.removeAttribute(attr);
  }
  fragment.querySelector('.ranking-character-header')?.style.removeProperty('--ranking-artwork');
  const back = selected ? '<a class="back ranking-loading-back" aria-hidden="true" inert><span>←</span> Back</a>' : '';
  for (const node of fragment.children) {
    node.classList.add('ranking-loading-layout');
    node.setAttribute('inert', '');
    node.setAttribute('aria-hidden', 'true');
  }
  return back + template.innerHTML;
}
