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

export function connectRecentShowcases(root, renderCards) {
  const shelf = root.querySelector('[data-showcase-recent]');
  if (!shelf) return;
  const list = shelf.querySelector('ul');
  const empty = shelf.querySelector('[data-recent-empty]');
  function paint() {
    const recent = recentShowcases();
    list.hidden = !recent.length;
    empty.hidden = Boolean(recent.length);
    list.innerHTML = renderCards(recent);
  }
  function change(event) { if (event.key === key || event.key === null) paint(); }
  paint();
  window.addEventListener('storage', change);
  return () => window.removeEventListener('storage', change);
}
