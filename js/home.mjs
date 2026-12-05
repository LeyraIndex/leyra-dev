import { release } from './data.mjs?v=20261202.209';
import { escapeText as e } from './views.mjs?v=20261202.209';
import { icon } from './icons.mjs?v=20261205.achievement-checklist';

export const elements = ['Pyro','Hydro','Dendro','Electro','Anemo','Cryo','Geo'];
const splashes = ['Shougun', 'Kazuha', 'Furina', 'Ayaka', 'Nahida', 'Mavuika', 'Skirk', 'Columbina'];
const mobileSplashes = splashes.filter(name => name !== 'Mavuika');
const mobileArtworkQuery = '(max-width: 768px)';
const splashInterval = 5000;
let lastSplash;
const date = value => new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value));
const exploreLinks = [
  ['nav-portrait', 'Showcases', 'Browse public player profiles and character builds.', '#players', 'mint'],
  ['nav-tiers', 'Tier List', 'Explore character and team rankings by role.', '#tier-list', 'rose'],
  ['nav-podium', 'Leaderboards', 'Compare artifact builds for individual characters.', '#build-score', 'gold'],
];
const databaseLinks = [
  ['users', 'Characters', 'Talents, constellations and ascension', '#characters'],
  ['sword', 'Weapons', 'Stats, passives and refinement', '#weapons'],
  ['builds', 'Artifacts', 'Set bonuses and piece details', '#artifacts'],
];
const progressLinks = [
  ['nav-checklist', 'Achievement Tracker', 'Mark achievements and track completion', '#achievements'],
  ['spark', 'Wish Counter', 'Import and review your wish history', '#tools/wish'],
  ['notes', 'Upgrade Calculator', 'Plan levels, talents and materials', '#tools/calculator'],
  ['bookmark', 'My Collection', 'Organize your characters and weapons', '#my-collection'],
];
const homeOrbit = `<svg class="home-orbit" width="420" height="300" viewBox="0 0 420 300" fill="none" aria-hidden="true">
  <g stroke="currentColor"><circle cx="238" cy="147" r="95" opacity=".25"/><circle cx="238" cy="147" r="121" stroke-dasharray="2 7" opacity=".39"/>
  <ellipse cx="238" cy="147" rx="150" ry="61" transform="rotate(-27 238 147)" opacity=".34"/>
  <path d="M238 71v152m-76-76h152m-130-54 108 108m0-108L184 201" opacity=".15"/></g>
  <path d="m238 104 11 31 32 12-32 12-11 31-12-31-31-12 31-12Z" fill="currentColor" opacity=".65"/>
  <path d="m327 62 4 11 11 4-11 4-4 11-4-11-11-4 11-4ZM132 115l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="currentColor" opacity=".63"/>
  <g fill="currentColor" opacity=".71"><circle cx="181" cy="71" r="2"/><circle cx="314" cy="192" r="3"/><circle cx="139" cy="193" r="2"/><circle cx="264" cy="224" r="2"/><circle cx="365" cy="108" r="2"/></g>
</svg>`;
const homeRow = ([glyph,title,description,href,tone='iris']) => `<li><a class="home-row-link home-accent-${tone}" href="${href}">
  <span class="home-tile-icon" aria-hidden="true">${icon(glyph, 20)}</span>
  <span class="home-row-copy"><strong>${title}</strong><span>${description}</span></span><svg class="home-row-arrow" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>
</a></li>`;
const directoryPanel = (key, title, caption, href, links) => `<section class="home-directory home-directory-${key}" aria-labelledby="home-${key}-title">
  <header class="home-directory-head"><div><p class="home-eyebrow">${caption}</p><h2 id="home-${key}-title">${title}</h2></div>
    <a class="home-text-link" href="${href}" aria-label="Open ${title}">View all <span aria-hidden="true">→</span></a></header>
  <ul class="home-directory-items" role="list">${links.map(homeRow).join('')}</ul>
</section>`;
const accountFeatures = [
  ['nav-checklist', 'Track Achievements', 'Mark achievements as complete and keep track of your progress.', null],
  ['notes', 'Save Builds', 'Keep snapshots of your favorite character builds.', 'saved'],
  ['shield', 'Link your UID', 'Connect your Genshin UID to your Leyra profile.', 'verification'],
  ['users', 'Customize your profile', 'Pick the builds you want to show on your profile.', 'profiles'],
];

export function home({ enabled }) {
  const artwork = matchMedia(mobileArtworkQuery).matches ? mobileSplashes : splashes;
  const available = artwork.filter(name => name !== lastSplash);
  lastSplash = available[Math.floor(Math.random()*available.length)];
  return `<div class="leyra-home">
    <section class="home-hero" aria-labelledby="home-title">
      <img class="home-splash" data-character="${lastSplash}" src="https://leyra.org/assets/home/${lastSplash}.webp" alt="" fetchpriority="high" decoding="async">
      <div class="home-hero-copy">
        <h1 id="home-title">Beyond your <em>build.</em></h1>
        <p class="home-hero-intro">Discover, showcase and explore your Genshin Impact builds.</p>
        <form class="hero-search" id="home-search">
          <label class="input-wrap">${icon('search')}<span class="sr-only">Genshin UID</span><input name="uid" inputmode="numeric" pattern="[0-9]{9,10}" maxlength="10" autocomplete="off" placeholder="Enter your Genshin UID…" required></label>
          <button class="button primary" type="submit">Search</button>
        </form>
        <p class="home-import-status" role="status"></p>
      </div>
    </section>
    <section class="home-dispatch" aria-labelledby="home-explore-title">
      <header class="home-editorial-heading"><div><p class="home-eyebrow">Explore Leyra</p><h2 id="home-explore-title">Your next stop in Teyvat</h2></div></header>
      <div class="home-entry-grid">
        <a class="home-featured-entry" href="#events">
          ${homeOrbit}<div class="home-featured-copy"><span class="home-eyebrow">Teyvat Calendar</span>
            <h3>Events &amp; Banners</h3><p>See what’s running, when Event Wishes end, and what’s coming in the next patch.</p>
            <span class="home-featured-cta">Open Events <span aria-hidden="true">→</span></span></div>
        </a>
        <ul class="home-route-stack" role="list">${exploreLinks.map(homeRow).join('')}</ul>
      </div>
    </section>
    <div class="home-directory-grid">
      ${directoryPanel('database', 'Database', 'Game Reference', '#database', databaseLinks)}
      ${directoryPanel('progress', 'Progress', 'Your Toolkit', '#tools', progressLinks)}
    </div>
    ${(() => {
      const account = accountFeatures.filter(([, , ,flag])=>!flag||enabled(flag));
      return account.length ? `<section class="home-account-band" aria-labelledby="home-account-title">
        <div class="home-account-lead"><p class="home-eyebrow">Leyra Accounts</p><h2 id="home-account-title">Make Leyra yours</h2></div>
        <ul role="list">${account.map(([glyph,title,description])=>
          `<li><span class="home-tile-icon" aria-hidden="true">${icon(glyph, 17)}</span><div><h3>${title}</h3><p>${description}</p></div></li>`).join('')}</ul>
      </section>` : '';
    })()}
    <section class="home-block home-updates" aria-labelledby="home-updates-title">
      <header class="home-directory-head"><div><p class="home-eyebrow">Project Notes</p><h2 id="home-updates-title">What’s New</h2></div>
        <a class="home-text-link" href="#announcements">All announcements <span aria-hidden="true">→</span></a></header>
      <div id="home-news">${announcementCard({title:release.title,version:release.version,summary:release.summary,published_at:release.date})}</div>
    </section>
  </div>`;
}

function announcementCard(entry) {
  const body = `<p class="home-news-meta"><span>v${e(entry.version)}</span><time datetime="${e(entry.published_at)}">${date(entry.published_at)}</time></p>
    <h3>${e(entry.title)}</h3><p>${e(entry.summary)}</p>`;
  return entry.id
    ? `<a class="home-news-card" href="#announcements/${encodeURIComponent(entry.id)}">${body}<span class="home-text-link">Read update →</span></a>`
    : `<article class="home-news-card">${body}</article>`;
}

export function announcementPage(entry) {
  return `<section class="panel details prose"><p class="home-news-meta">v${e(entry.version)} · ${date(entry.published_at)}</p><h1>${e(entry.title)}</h1>
    <p>${e(entry.summary)}</p><p class="announcement-body">${e(entry.body)}</p><a href="#announcements">All announcements</a></section>`;
}

export function announcementList({ rows, hasMore }, offset) {
  return `<div class="page-heading"><h1>Announcements</h1></div><div class="home-announcement-list">
    ${rows.length ? rows.map(announcementCard).join('') : '<p>No published announcements yet.</p>'}
    <nav class="actions" aria-label="Announcements pages">${offset ? `<a class="button" href="#announcements?offset=${offset-20}">Previous</a>` : ''}
    ${hasMore ? `<a class="button" href="#announcements?offset=${offset+20}">Next</a>` : ''}</nav></div>`;
}

function connectHeroArtwork(hero) {
  let current = hero.querySelector('.home-splash');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia(mobileArtworkQuery);
  let index = splashes.indexOf(lastSplash);
  let timer;
  let loading = false;
  let connected = true;

  current.addEventListener('error', event => event.currentTarget.remove(), { once: true });
  if (current.complete && !current.naturalWidth) current.remove();

  async function advance() {
    if (motion.matches || document.hidden || loading) return;
    loading = true;
    index = (index + 1) % splashes.length;
    if (mobile.matches && !mobileSplashes.includes(splashes[index])) index = (index + 1) % splashes.length;
    const next = new Image();
    next.className = 'home-splash';
    next.alt = '';
    next.dataset.character = splashes[index];
    next.src = `https://leyra.org/assets/home/${splashes[index]}.webp`;
    try {
      await next.decode();
      if (!connected || motion.matches || document.hidden) return;
      if (mobile.matches && !mobileSplashes.includes(next.dataset.character)) return;
      const previous = current;
      hero.prepend(next);
      current = next;
      const timing = { duration: 800, easing: 'ease-in-out' };
      next.animate([{ opacity: 0, transform: 'translateX(10px) scale(1.035)' }, { opacity: 1, transform: 'none' }], timing);
      if (previous.isConnected) {
        const fade = previous.animate([{ opacity: 1 }, { opacity: 0 }], timing);
        fade.finished.then(() => previous.remove(), () => previous.remove());
      }
    } catch {
      // Keep the last available artwork and try the next character on the next tick.
    } finally {
      loading = false;
    }
  }

  function schedule() {
    clearInterval(timer);
    if (!motion.matches && !document.hidden) timer = setInterval(advance, splashInterval);
  }

  function updateArtworkForViewport() {
    if (!mobile.matches || mobileSplashes.includes(current.dataset.character)) return;
    const name = mobileSplashes[0];
    index = splashes.indexOf(name);
    current.dataset.character = name;
    current.src = `https://leyra.org/assets/home/${name}.webp`;
  }

  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  mobile.addEventListener('change', updateArtworkForViewport);
  updateArtworkForViewport();
  schedule();
  return () => {
    connected = false;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', schedule);
    motion.removeEventListener('change', schedule);
    mobile.removeEventListener('change', updateArtworkForViewport);
  };
}

export function connectHomepage(root, {api, active}) {
  const disconnectArtwork = connectHeroArtwork(root.querySelector('.home-hero'));
  api('announcements').then(({rows})=>{
    if(active() && rows.length) root.querySelector('#home-news').innerHTML = announcementCard(rows[0]);
  }).catch(()=>{});
  return disconnectArtwork;
}
