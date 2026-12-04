import { release } from './data.mjs?v=20261202.209';
import { escapeText as e } from './views.mjs?v=20261202.209';
import { icon } from './icons.mjs?v=20261201.2';

export const elements = ['Pyro','Hydro','Dendro','Electro','Anemo','Cryo','Geo'];
const splashes = ['Shougun', 'Kazuha', 'Furina', 'Ayaka', 'Nahida', 'Mavuika', 'Skirk', 'Columbina'];
const mobileSplashes = splashes.filter(name => name !== 'Mavuika');
const mobileArtworkQuery = '(max-width: 768px)';
const splashInterval = 5000;
let lastSplash;
const date = value => new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value));
const discoverCards = [
  ['builds', 'Open a profile', 'Search by UID or browse public showcases.', '#players', 'Browse showcases'],
  ['notes', 'Explore the tier list', 'Find where characters rank in each role.', '#tier-list', 'View tier list'],
  ['users', 'Characters', 'Look up talents, constellations and ascension materials.', '#characters', 'Browse characters'],
  ['sword', 'Weapons', 'Check weapon stats, passives and refinement effects.', '#weapons', 'Browse weapons'],
  ['spark', 'Artifacts', 'Find artifact sets and see their set bonuses.', '#artifacts', 'Browse artifacts'],
];
const accountFeatures = [
  ['trophy', 'Track Achievements', 'Mark achievements as complete and keep track of your progress.', null],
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
      <img class="home-splash" data-character="${lastSplash}" src="https://leyraindex.vercel.app/assets/home/${lastSplash}.webp" alt="" fetchpriority="high" decoding="async">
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
    <section class="home-block home-discover" aria-labelledby="home-discover-title">
      <header class="home-discover-heading"><h2 id="home-discover-title">Discover Leyra</h2><p>Find a player profile, check the tier list, or browse game data.</p></header>
      <ol class="home-discover-grid" role="list">${discoverCards.map(([glyph,title,description,href,label],index)=>`
        <li><a class="home-discover-card" href="${href}">
          <span class="home-discover-top" aria-hidden="true">${icon(glyph)}<span>0${index+1}</span></span>
          <span class="home-discover-title">${title}</span><span class="home-discover-description">${description}</span><span class="home-discover-cta">${label} <span aria-hidden="true">→</span></span>
        </a></li>`).join('')}</ol>
      ${(() => {
        const available = accountFeatures.filter(([, , ,flag])=>!flag||enabled(flag));
        return available.length ? `<section class="home-discover-account" aria-labelledby="home-discover-account-title">
          <h3 id="home-discover-account-title">With a Leyra account</h3>
          <ul role="list">${available.map(([glyph,title,description])=>
            `<li><span class="home-account-feature-icon" aria-hidden="true">${icon(glyph)}</span><div><h4>${title}</h4><p>${description}</p></div></li>`).join('')}</ul>
        </section>` : '';
      })()}
    </section>
    <section class="home-block">
      <header class="home-section-heading"><h2>What’s New</h2><a href="#announcements">All announcements →</a></header>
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
    next.src = `https://leyraindex.vercel.app/assets/home/${splashes[index]}.webp`;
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
    current.src = `https://leyraindex.vercel.app/assets/home/${name}.webp`;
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
