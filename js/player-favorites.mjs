import { isPublicId } from './data.mjs?v=20261202.209';
import { routeHref } from './routes.mjs?v=20261205.event-gallery';

const storageKey = 'leyra:player-favorites:v1';
const fallbackName = 'Player profile';

function record(player) {
  const id = player?.id;
  if (!isPublicId(id) || id.length > 128) return null;
  const name = typeof player.name === 'string' ? player.name.trim().slice(0, 100) : '';
  return { id, name: name || fallbackName };
}

function read() {
  let raw;
  try { raw = JSON.parse(localStorage.getItem(storageKey) ?? '[]'); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  return raw.map(record).filter(item => item && !seen.has(item.id) && seen.add(item.id));
}

function write(items) { localStorage.setItem(storageKey, JSON.stringify(items)); }

function observe(change) {
  const listener = event => {
    if (event.key === storageKey || event.key === null) change();
  };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}

export function connectProfileFavorite(root, player) {
  const button = root.querySelector('[data-player-favorite]');
  const item = record(player);
  if (!button || !item) return;
  const feedback = root.querySelector('[data-favorite-feedback]');
  function paint() {
    const saved = read().some(entry => entry.id === item.id);
    button.setAttribute('aria-pressed', String(saved));
    button.title = saved ? 'Remove from favorites' : 'Add to favorites';
  }
  paint();
  let toastTimer;
  function showToast(message, tone = 'success') {
    if (!feedback) return;
    clearTimeout(toastTimer);
    feedback.textContent = message;
    feedback.dataset.tone = tone;
    feedback.dataset.visible = '';
    toastTimer = setTimeout(() => { delete feedback.dataset.visible; }, 2450);
  }
  button.addEventListener('click', () => {
    const items = read();
    const saved = items.some(entry => entry.id === item.id);
    try {
      write(saved ? items.filter(entry => entry.id !== item.id) : [item, ...items]);
      paint();
      showToast(saved ? 'Removed from favorites' : 'Added to favorites');
    } catch { showToast('Could not update favorites', 'error'); }
  });
  const unobserve = observe(paint);
  return () => { unobserve(); clearTimeout(toastTimer); };
}

export function connectPlayerFavorites(root) {
  const section = root.querySelector('[data-player-favorites]');
  if (!section) return;
  const summary = section.querySelector('summary');
  const list = section.querySelector('[data-favorites-list]');
  const feedback = root.querySelector('[data-favorite-feedback]');
  const empty = section.querySelector('[data-favorites-empty]');
  function paint() {
    const items = read();
    const focused = document.activeElement;
    const activeId = list.contains(focused) ? focused.closest('li')?.dataset.favoriteId : undefined;
    const activeIndex = activeId ? [...list.children].findIndex(row => row.dataset.favoriteId === activeId) : -1;
    const focusRemove = focused?.matches('.favorite-remove');
    section.hidden = !empty && !items.length;
    if (empty) { empty.hidden = Boolean(items.length); list.hidden = !items.length; }
    section.querySelector('[data-favorites-count]').textContent = items.length ? String(items.length) : '';
    list.replaceChildren(...items.map(item => {
      const row = document.createElement('li');
      row.dataset.favoriteId = item.id;
      const link = document.createElement('a');
      link.href = routeHref('players/' + encodeURIComponent(item.id));
      link.textContent = item.name;
      link.title = item.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button favorite-remove';
      remove.setAttribute('aria-label', 'Remove ' + item.name + ' from favorites');
      remove.title = 'Remove favorite';
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        try {
          write(read().filter(entry => entry.id !== item.id));
          paint();
          feedback.textContent = 'Removed ' + item.name + ' from favorites.';
        } catch { feedback.textContent = 'This browser could not update your favorites.'; }
      });
      row.append(link, remove);
      return row;
    }));
    if (activeId) {
      const replacement = [...list.children].find(row => row.dataset.favoriteId === activeId) ??
        list.children[Math.min(activeIndex, list.children.length - 1)];
      (replacement?.querySelector(focusRemove ? 'button' : 'a') ??
        (section.hidden ? root.querySelector('#player-filters input') : summary))?.focus();
    }
  }
  paint();
  return observe(paint);
}
