import { showcaseNamecard } from './showcase-namecard.mjs?v=20261205.showcase-namecards';
import { regions } from './regions.mjs';

const key = 'leyra:showcase-recent:v1';
export const recentShowcaseLimit = 8;
const safeAvatar = value => typeof value === 'string' && /^https:\/\/enka\.network\/ui\/UI_[a-z0-9_]+\.(?:png|jpe?g)$/i.test(value) ? value : null;
function record(player) {
  if (!/^p-[a-f0-9]{32}$/i.test(player?.id ?? '')) return null;
  const name = typeof player.name === 'string' ? player.name.trim().slice(0, 100) : '';
  const namecard = showcaseNamecard(player.namecard);
  const avatar = safeAvatar(player.avatar);
  const achievements = player.achievements ?? player.stats?.achievements;
  return { id: player.id, name: name || 'Player profile', ...(namecard ? { namecard } : {}), ...(avatar ? { avatar } : {}),
    ...(Object.hasOwn(regions, player.region) ? { region: player.region } : {}),
    ...(Number.isSafeInteger(player.rank) && player.rank >= 0 ? { rank: player.rank } : {}),
    ...(Number.isSafeInteger(achievements) && achievements >= 0 ? { achievements } : {}),
    ...(player.verified === true ? { verified: true } : {}),
  };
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

const openKey = 'leyra:showcase-recent-open:v1';

export function recentlyViewedOpen(storage) {
  try { return (storage ?? globalThis.localStorage)?.getItem(openKey) !== 'false'; }
  catch { return true; }
}

export function setRecentlyViewedOpen(open, storage) {
  try { (storage ?? globalThis.localStorage)?.setItem(openKey, String(Boolean(open))); }
  catch { /* Optional, browser-local preference. */ }
}

export function removeRecentShowcase(id, storage) {
  const local = storage ?? globalThis.localStorage;
  if (!/^p-[a-f0-9]{32}$/i.test(id ?? '')) return;
  local.setItem(key, JSON.stringify(recentShowcases(local).filter(item => item.id !== id)));
}

export function clearRecentShowcases(storage) {
  (storage ?? globalThis.localStorage).removeItem(key);
}

export function connectRecentShowcases(root, renderCards, { demoRows = null } = {}) {
  const shell = root.querySelector('[data-showcase-history]');
  if (!shell) return;
  const shelf = shell.querySelector('[data-showcase-recent]');
  const summary = shelf.querySelector('summary');
  const list = shelf.querySelector('ul');
  const empty = shelf.querySelector('[data-recent-empty]');
  const clear = shell.querySelector('[data-recent-clear]');
  const demo = Array.isArray(demoRows);
  let rows = demo ? [...demoRows] : recentShowcases();
  shelf.open = recentlyViewedOpen();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  function paint() {
    if (!demo) rows = recentShowcases();
    list.hidden = !rows.length;
    empty.hidden = Boolean(rows.length);
    clear.hidden = !rows.length;
    list.innerHTML = renderCards(rows);
  }
  shelf.addEventListener('toggle', () => setRecentlyViewedOpen(shelf.open), options);
  shell.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === clear) {
      if (!demo && !window.confirm('Clear all recently viewed profiles from this browser?')) return;
      try {
        if (demo) rows = [];
        else clearRecentShowcases();
        paint();
        summary.focus();
      } catch { /* Keep the previous rows when the browser blocks storage. */ }
      return;
    }
    const id = button.dataset.recentRemove;
    if (!id) return;
    const buttons = [...list.querySelectorAll('[data-recent-remove]')];
    const index = buttons.indexOf(button);
    try {
      if (demo) rows = rows.filter(row => row.demoId !== id);
      else removeRecentShowcase(id);
      paint();
      const remaining = list.querySelectorAll('[data-recent-remove]');
      (remaining[Math.min(index, remaining.length - 1)] ?? summary).focus();
    } catch { /* Keep the previous rows when the browser blocks storage. */ }
  }, options);
  window.addEventListener('storage', event => {
    if (event.key === openKey || event.key === null) shelf.open = recentlyViewedOpen();
    if (!demo && (event.key === key || event.key === null)) paint();
  }, options);
  paint();
  return () => controller.abort();
}
