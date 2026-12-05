import { currentRoute, linkRoute, routeHref } from './routes.mjs?v=20261205.event-gallery';
import { icon } from './icons.mjs?v=20261204.leyra-dev-nav-medal';

const groups = {
  database: [
    ['#characters', 'Characters', 'nav-portrait'],
    ['#weapons', 'Weapons', 'sword'],
    ['#artifacts', 'Artifacts', 'builds'],
  ],
  tools: [
    ['#my-collection', 'My Collection', 'bookmark'],
    ['#tools/calculator', 'Upgrade Calculator', 'nav-book'],
    ['#tools/wish', 'Wish Counter', 'spark'],
    ['#achievements', 'Achievement Tracker', 'nav-medal'],
  ],
};
const caret = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

export function connectDesktopNavigation(nav) {
  const breakpoint = matchMedia('(min-width: 891px)');
  const hover = matchMedia('(any-hover: hover)');
  let items = [], opened, openMode, hoverCloseTimer;
  const cancelHoverClose = () => {
    clearTimeout(hoverCloseTimer);
    hoverCloseTimer = undefined;
  };
  const setOpen = (item, expanded) => {
    item.toggle.setAttribute('aria-expanded', String(expanded));
    item.panel.hidden = !expanded;
    item.group.toggleAttribute('data-open', expanded);
  };
  const close = (item = opened, restoreFocus = false) => {
    if (!item || opened !== item) return;
    cancelHoverClose();
    if (restoreFocus && item.group.contains(document.activeElement)) item.toggle.focus();
    setOpen(item, false);
    opened = openMode = undefined;
  };
  const open = (item, mode) => {
    cancelHoverClose();
    if (item === opened) {
      // A chevron click promotes a hover-open menu instead of immediately hiding it.
      if (mode === 'explicit') openMode = mode;
      return;
    }
    close();
    opened = item;
    openMode = mode;
    setOpen(item, true);
  };
  function updateActive() {
    const route = currentRoute().split('?')[0];
    for (const { panel } of items) {
      for (const link of panel.querySelectorAll('a')) {
        const key = linkRoute(link);
        if (route === key) link.setAttribute('aria-current', 'page');
        else if (route.startsWith(key + '/')) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }
  function mount() {
    close();
    for (const { group, link } of items) group.replaceWith(link);
    items = [];
    if (!breakpoint.matches) return;
    for (const link of nav.querySelectorAll(':scope > a')) {
      const key = linkRoute(link).slice(1);
      const entries = groups[key];
      if (!entries) continue;
      const title = link.textContent.trim();
      const group = document.createElement('div');
      group.className = 'nav-flyout';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'nav-flyout-toggle';
      toggle.innerHTML = caret;
      toggle.setAttribute('aria-label', title + ' links');
      const panel = document.createElement('ul');
      panel.className = 'nav-flyout-panel';
      panel.id = 'nav-flyout-' + key;
      toggle.setAttribute('aria-controls', panel.id);
      panel.innerHTML = entries.map(([href, label, glyph]) =>
        '<li><a href="' + routeHref(href) + '">' + icon(glyph, 18) + '<span>' + label + '</span></a></li>').join('');
      link.before(group);
      group.append(link, toggle, panel);
      const item = { group, toggle, panel, link };
      items.push(item);
      setOpen(item, false);
      group.addEventListener('pointerenter', event => {
        if (!hover.matches || event.pointerType === 'touch') return;
        if (opened === item) cancelHoverClose();
        else if (!opened?.panel.contains(document.activeElement)) open(item, 'hover');
      });
      group.addEventListener('pointerleave', () => {
        if (opened !== item || openMode !== 'hover' || panel.contains(document.activeElement)) return;
        cancelHoverClose();
        // Keep the panel reachable while crossing diagonally to its outer links.
        hoverCloseTimer = setTimeout(() => {
          if (openMode === 'hover' && !panel.contains(document.activeElement)) close(item);
        }, 180);
      });
      group.addEventListener('focusout', event => {
        if (!group.contains(event.relatedTarget)) close(item);
      });
      group.addEventListener('click', event => {
        if (event.target.closest('a')) close(item);
      });
      toggle.addEventListener('click', () => {
        if (opened === item && openMode === 'explicit') close(item);
        else open(item, 'explicit');
      });
      group.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown' || ![link,toggle].includes(event.target)) return;
        event.preventDefault();
        open(item, 'explicit');
        panel.querySelector('a').focus();
      });
    }
    updateActive();
  }
  document.addEventListener('pointerdown', event => {
    if (opened && !opened.group.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !opened) return;
    event.preventDefault();
    close(opened, true);
  });
  window.addEventListener('leyra:routechange', () => {
    close();
    queueMicrotask(updateActive);
  });
  breakpoint.addEventListener('change', mount);
  mount();
}
