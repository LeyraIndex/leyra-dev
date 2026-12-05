import { showcaseNamecard } from './showcase-namecard.mjs?v=20261205.showcase-namecards';
import { routeHref } from './routes.mjs?v=20261205.event-gallery';

const key = 'leyra:showcase-recent:v1';
export const recentShowcaseLimit = 8;
const safeAvatar = value => typeof value === 'string' && /^https:\/\/enka\.network\/ui\/UI_[a-z0-9_]+\.(?:png|jpe?g)$/i.test(value) ? value : null;
function record(player) {
  if (!/^p-[a-f0-9]{32}$/i.test(player?.id ?? '')) return null;
  const name = typeof player.name === 'string' ? player.name.trim().slice(0, 100) : '';
  const namecard = showcaseNamecard(player.namecard);
  const avatar = safeAvatar(player.avatar);
  return { id: player.id, name: name || 'Player profile', ...(namecard ? { namecard } : {}), ...(avatar ? { avatar } : {}) };
}

export function recentShowcases(storage) {
  let raw;
  try { raw = JSON.parse((storage ?? globalThis.localStorage)?.getItem(key) ?? '[]'); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const added = new Set();
  return raw.map(record).filter(item => item && !added.has(item.id) && added.add(item.id)).slice(0, recentShowcaseLimit);
}

export function rememberShowcase(player, storage) {
  const item = record(player);
  if (!item) return;
  try {
    const currentStorage = storage ?? globalThis.localStorage;
    currentStorage.setItem(key, JSON.stringify([item, ...recentShowcases(currentStorage).filter(row => row.id !== item.id)].slice(0, recentShowcaseLimit)));
  } catch { /* Optional, browser-local history. */ }
}

export function connectRecentShowcases(root) {
  const shelf = root.querySelector('[data-showcase-recent]');
  if (!shelf) return;
  const list = shelf.querySelector('ul');
  const empty = shelf.querySelector('[data-recent-empty]');
  function paint() {
    const recent = recentShowcases();
    list.hidden = !recent.length;
    empty.hidden = Boolean(recent.length);
    list.replaceChildren(...recent.map(item => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = routeHref('players/' + encodeURIComponent(item.id));
      link.title = item.name;
      link.className = 'showcase-recent-tile';
      const portrait = document.createElement(item.avatar ? 'img' : 'span');
      portrait.className = 'showcase-recent-portrait';
      if (item.avatar) {
        portrait.src = item.avatar;
        portrait.alt = '';
        portrait.loading = 'lazy';
        portrait.referrerPolicy = 'no-referrer';
        portrait.draggable = false;
      } else {
        portrait.textContent = Array.from(item.name.trim()).slice(0, 2).join('').toUpperCase();
        portrait.setAttribute('aria-hidden', 'true');
      }
      const label = document.createElement('span');
      label.textContent = item.name;
      link.append(portrait, label);
      row.append(link);
      return row;
    }));
  }
  function change(event) { if (event.key === key || event.key === null) paint(); }
  paint();
  window.addEventListener('storage', change);
  return () => window.removeEventListener('storage', change);
}
