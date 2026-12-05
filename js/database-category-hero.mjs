import { icon } from './icons.mjs?v=20261204.leyra-dev-nav-medal';

const categories = {
  characters: {
    title:'Characters', subtitle:'Explore elements, talents and constellations for the characters of Teyvat.',
    glyph:'nav-portrait', left:'spark', right:'globe', theme:'The Roster',
    trace:'<path d="M37 106 86 55l106 84 78-97m-233 64 66 44 89-11m0 0 62 22"/><circle cx="86" cy="55" r="3"/><circle cx="103" cy="150" r="2"/><circle cx="270" cy="42" r="3"/><circle cx="254" cy="161" r="2"/>',
  },
  weapons: {
    title:'Weapons', subtitle:'Compare weapon types, base stats and refinement effects.',
    glyph:'sword', left:'shield', right:'spark', theme:'The Arsenal',
    trace:'<path d="M31 123 119 35m-75 126L192 13M148 172 271 49M207 177l69-69m-205 29 22 22m132-116 26 26"/><circle cx="119" cy="35" r="2"/><circle cx="276" cy="108" r="2"/>',
  },
  artifacts: {
    title:'Artifacts', subtitle:'Browse artifact sets and find out what their set bonuses do.',
    glyph:'builds', left:'spark', right:'nav-medal', theme:'The Collection',
    trace:'<path d="m160 13 113 79-113 79L47 92Zm0 20 85 59-85 59-85-59Zm-113 59h226M160 13v158"/><circle cx="160" cy="13" r="2"/><circle cx="273" cy="92" r="3"/><circle cx="160" cy="171" r="2"/>',
  },
};

export function databaseCategoryHero(key) {
  const { title, subtitle, glyph, left, right, theme, trace } = categories[key];
  return `<header class="database-category-hero database-category-hero--${key}">
    <div class="database-category-copy">
      <span class="database-category-kicker">${icon(glyph,16)} Database <span aria-hidden="true">·</span> ${theme}</span>
      <h1>${title}</h1>
      <p>${subtitle}</p>
    </div>
    <div class="database-category-art" aria-hidden="true">
      <svg viewBox="0 0 320 184" class="database-category-orbits" fill="none">
        <g stroke="currentColor">${trace}<circle cx="160" cy="92" r="63" stroke-dasharray="2 6"/><circle cx="160" cy="92" r="76" opacity=".5"/></g>
      </svg>
      <span class="database-category-badge database-category-badge--left">${icon(left,23)}</span>
      <span class="database-category-emblem">${icon(glyph,64)}</span>
      <span class="database-category-badge database-category-badge--right">${icon(right,21)}</span>
    </div>
  </header>`;
}
