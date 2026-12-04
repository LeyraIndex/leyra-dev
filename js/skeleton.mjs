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

export function achievementSkeleton(detail) {
  return detail ? listSkeleton('rows', 6) : shell('', tiles(12));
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
    case 'announcements': case 'changelog': return detail ? 'article' : 'announcements';
    case 'support': return 'support';
    case 'about': return 'article';
    default: return 'generic';
  }
}

export function buildCardSkeleton() {
  return `<div class="build-card-frame skeleton-build-frame" aria-hidden="true"><div class="personal-card skeleton-personal-card">
    <div class="card-character skeleton-card-character">${block('card-art')}<div class="skeleton-copy">${block('title')}${block('short')}</div></div>
    <div class="card-loadout skeleton-card-loadout"><div class="skeleton-card-weapon">${block('portrait')}<div class="skeleton-copy">${block()}${block('short')}</div></div>
      <div class="skeleton-card-stats">${repeat(8, () => `<div>${block('dot')}${block()}${block('short')}</div>`)}</div></div>
    <div class="card-equipment skeleton-card-equipment">${repeat(5, () => `<div class="skeleton-card-piece">${block('portrait')}<div class="skeleton-copy">${block()}${block('short')}${block('short')}</div></div>`)}</div>
  </div></div>`;
}

export function profileBuildSkeleton() {
  return `<div class="build-switcher" aria-hidden="true"></div><div id="build-card-view" aria-hidden="true">${buildCardSkeleton()}</div>`;
}

function endgameSkeleton() {
  return `<section class="endgame"><div class="endgame-grid">${[3,3,2].map((count,index) =>
    `<article class="endgame-card"><h3><span class="endgame-icon skeleton-shape"></span><span class="skeleton-uid-label">&nbsp;</span></h3>
      <dl class="facts">${repeat(count, row => `<div${index === 2 && row === 0 ? ' class="skeleton-endgame-medal-row"' : ''}>
        <dt class="skeleton-uid-label">&nbsp;</dt><dd class="skeleton-uid-label">&nbsp;</dd></div>`)}</dl></article>`
  ).join('')}</div></section>`;
}

function uidProfileSkeleton() {
  return shell('skeleton-uid-page', `<div class="uid-profile-toolbar skeleton-uid-toolbar">${block('back')}${block('updated')}</div>
    <section class="panel details">
      <div class="uid-banner has-namecard skeleton-player">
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

export function pageSkeleton(kind) {
  const back = block('back');
  switch (kind) {
    case 'homepage':
      return shell('leyra-home skeleton-home', `
        <section class="home-hero"><div class="home-hero-copy">${block('title')}${block()}${block('search')}</div></section>
        <section class="home-discover"><div class="home-discover-heading">${block('title')}${block('short')}</div>
          <ol class="home-discover-grid">${repeat(5, () => `<li><div class="home-discover-card">${block('short')}${block()}${block('short')}</div></li>`)}</ol>
          <section class="home-discover-account">${block('short')}
            <ul>${repeat(4, () => `<li>${block('line')}<div class="skeleton-copy">${block()}${block('short')}</div></li>`)}</ul>
          </section>
        </section><section>${block('title')}${story()}</section>`);
    case 'player-directory':
      return shell('', `${back}${heading()}${filters(2)}<div class="skeleton-list-grid">${rows(8)}</div>`);
    case 'build':
      return shell('', `${back}${heading()}<div class="panel skeleton-build">${block('art')}<div class="skeleton-copy">${lines()}${block()}${block('short')}</div></div>${tiles(5)}`);
    case 'ranking':
      return shell('', `${back}${heading()}${filters(3)}<div class="skeleton-list">${rows(8)}</div>`);
    case 'catalogue':
    case 'achievements':
      return shell('', `${back}${heading()}${filters(2)}${tiles(12)}`);
    case 'achievement-detail':
      return shell('', `${back}${heading()}${filters(3)}<div class="skeleton-list">${rows(6)}</div>`);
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
