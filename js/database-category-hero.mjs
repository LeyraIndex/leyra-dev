import { icon } from './icons.mjs?v=20261205.achievement-checklist';

const categories = {
  characters: {
    title:'Characters', subtitle:'Explore elements, talents and constellations.', art:'traveler',
    glyph:'nav-portrait', left:'furina-icon', right:'raiden-icon', theme:'The Roster',
    trace:'<path d="M37 106 86 55l106 84 78-97m-233 64 66 44 89-11m0 0 62 22"/><circle cx="86" cy="55" r="3"/><circle cx="103" cy="150" r="2"/><circle cx="270" cy="42" r="3"/><circle cx="254" cy="161" r="2"/>',
  },
  weapons: {
    title:'Weapons', subtitle:'Compare weapon stats and refinements.', art:'aquila-favonia',
    glyph:'sword', left:'homa', right:'mistsplitter', theme:'The Arsenal',
    trace:'<path d="M31 123 119 35m-75 126L192 13M148 172 271 49M207 177l69-69m-205 29 22 22m132-116 26 26"/><circle cx="119" cy="35" r="2"/><circle cx="276" cy="108" r="2"/>',
  },
  artifacts: {
    title:'Artifacts', subtitle:'Explore artifact sets and their bonuses.', art:'harmonic-whimsy',
    glyph:'builds', left:'golden-troupe', right:'emblem', theme:'The Collection',
    trace:'<path d="m160 13 113 79-113 79L47 92Zm0 20 85 59-85 59-85-59Zm-113 59h226M160 13v158"/><circle cx="160" cy="13" r="2"/><circle cx="273" cy="92" r="3"/><circle cx="160" cy="171" r="2"/>',
  },
};

// Keep the new illustration styled even when GitHub Pages serves a cached shell.
function installCategoryStyles() {
  if (typeof document === 'undefined' || document.getElementById('database-category-styles')) return;
  const style = document.createElement('style');
  style.id = 'database-category-styles';
  style.textContent = `
/* Each catalogue has its own illustration; headings and filters share a grid width. */
.database-category-hero {
  --catalog-ink:#e0cfff; --catalog-glow:#6b4d9d; --catalog-base:#1a172f;
  isolation:isolate; position:relative; overflow:hidden;
  display:grid; grid-template-columns:minmax(0,1fr) clamp(200px,29vw,480px); align-items:center;
  --catalog-gutter:clamp(20px,4vw,48px);
  --catalog-title:clamp(1.85rem,4vw,3.8rem);
  /* Match the Database overview: same padding, title scale and description line heights. */
  padding:var(--catalog-gutter);
  margin:0 0 1rem; border-radius:20px; color:#f8f6ff;
  border:1px solid color-mix(in srgb,var(--catalog-ink) 28%,transparent);
  background:radial-gradient(ellipse at 86% 16%,color-mix(in srgb,var(--catalog-glow) 76%,transparent),transparent 66%),
    linear-gradient(116deg,var(--catalog-base),#19182c 72%,var(--catalog-base));
}
.database-category-hero--weapons { --catalog-ink:#ffe1a3; --catalog-glow:#775132; --catalog-base:#281d25 }
.database-category-hero--artifacts { --catalog-ink:#b6f2e3; --catalog-glow:#356d68; --catalog-base:#152a32 }
.database-category-hero::before {
  content:""; position:absolute; inset:0; z-index:-1; pointer-events:none; opacity:.72;
  background:radial-gradient(circle,color-mix(in srgb,var(--catalog-ink) 64%,transparent) 0 1px,transparent 1.65px) 25px 22px/103px 77px,
    radial-gradient(circle,color-mix(in srgb,var(--catalog-ink) 34%,transparent) 0 1px,transparent 1.65px) 60px 48px/151px 109px;
  mask-image:linear-gradient(90deg,transparent 14%,#000 85%);
}
/* Use the overview caption as a sizing ruler so the height stays consistent
   even when this line wraps differently with the device's default font. */
.database-category-hero::after {
  content: "Look up the characters, weapons and artifact sets behind your builds.";
  visibility:hidden; pointer-events:none; grid-area:1 / 1 / 2 / -1;
  padding-top:calc(30.28px + 1.04 * var(--catalog-title)); font-size:1rem; line-height:1.45;
}
.database-category-copy { grid-area:1 / 1; position:relative; z-index:1; min-width:0 }
.database-category-kicker {
  display:flex; align-items:center; flex-wrap:wrap; gap:.4rem; color:var(--catalog-ink);
  font-size:.72rem; font-weight:750; text-transform:uppercase; letter-spacing:.135em;
}
.database-category-kicker svg { flex:none }
.database-category-copy h1 { margin:5px 0 8px; color:inherit; font-size:var(--catalog-title); line-height:1.04; letter-spacing:-.04em }
.database-category-copy p { margin:0; color:#dfdbea; font-size:1rem; line-height:1.45; max-width:60ch }
.database-category-art { grid-area:1 / 2; position:relative; width:min(100%,390px); height:clamp(72px,8vw,112px); justify-self:center; color:var(--catalog-ink) }
.database-category-orbits { position:absolute; inset:0; width:100%; height:100%; opacity:.38 }
.database-category-emblem,.database-category-badge {
  position:absolute; display:grid; place-items:center; border-radius:50%;
  border:1px solid color-mix(in srgb,var(--catalog-ink) 47%,transparent);
  background:color-mix(in srgb,var(--catalog-base) 82%,transparent);
}
.database-category-emblem {
  width:clamp(68px,7.6vw,116px); aspect-ratio:1; left:50%; top:50%; transform:translate(-50%,-50%);
  box-shadow:0 0 2.2rem color-mix(in srgb,var(--catalog-ink) 21%,transparent),inset 0 0 1.4rem color-mix(in srgb,var(--catalog-glow) 60%,transparent);
}
.database-category-emblem img {
  width:87%; height:87%; object-fit:contain; filter:drop-shadow(0 0 .5rem color-mix(in srgb,var(--catalog-ink) 48%,transparent));
  user-select:none;
}
.database-category-hero--characters .database-category-emblem img { border-radius:50%; }
.database-category-badge { width:3.4rem; aspect-ratio:1; transform:translate(-50%,-50%); opacity:.95; }
.database-category-badge img { width:87%; height:87%; object-fit:contain; }
.database-category-badge--left { left:23%; top:68% }
.database-category-badge--right { left:75%; top:27% }
@media (max-width:640px) {
  .database-category-hero { grid-template-columns:minmax(0,1fr) clamp(52px,17vw,100px); gap:.45rem; border-radius:15px }
  .database-category-orbits { inset:50% auto auto 50%; width:180%; height:auto; transform:translate(-50%,-50%) }
  .database-category-emblem { width:clamp(48px,13.7vw,78px) }
  .database-category-badge { width:clamp(19px,5.5vw,29px); z-index:1; }
  .database-category-badge--left { left:12%; top:81%; }
  .database-category-badge--right { left:88%; top:19%; }
  .database-category-kicker { font-size:.64rem; letter-spacing:.105em }
}
/* During a Pages rollout, the previous shell could still add a directory Back button. */
#content:has(> .database-category-hero) > a.back { display:none }
@media (min-width:1051px) {
  #content.shell:has(.database-category-hero) { width:min(var(--leyra-wide-page-max,1800px),calc(100% - 40px)); }
}
@media (max-width:1050px) {
  #content.shell:has(.database-category-hero) { width:calc(100% - 28px); }
}
`;
  document.head.append(style);
}

export function databaseCategoryHero(key) {
  installCategoryStyles();
  const { title, subtitle, art, glyph, left, right, theme, trace } = categories[key];
  return `<header class="database-category-hero database-category-hero--${key}">
    <div class="database-category-copy">
      <span class="database-category-kicker">${icon(glyph,16)} Database <span aria-hidden="true">·</span> ${theme}</span>
      <h1>${title}</h1>
      <p>${subtitle}</p>
    </div>
    <div class="database-category-art" aria-hidden="true">
      <svg width="320" height="184" viewBox="0 0 320 184" class="database-category-orbits" fill="none">
        <g stroke="currentColor">${trace}<circle cx="160" cy="92" r="63" stroke-dasharray="2 6"/><circle cx="160" cy="92" r="76" opacity=".5"/></g>
      </svg>
      <span class="database-category-badge database-category-badge--left"><img src="assets/database-rotation/${left}.webp" width="36" height="36" alt="" draggable="false" decoding="async"></span>
      <span class="database-category-emblem"><img src="assets/database-category/${art}.webp" width="82" height="82" alt="" draggable="false" decoding="async"></span>
      <span class="database-category-badge database-category-badge--right"><img src="assets/database-rotation/${right}.webp" width="36" height="36" alt="" draggable="false" decoding="async"></span>
    </div>
  </header>`;
}
