import { leaderboardFavoriteOptions as boards } from './build-score.mjs?v=20261204.leyra-dev-leaderboard-favorites';

const key = 'leyra-board-favorites-v1';
const boardKey = id => 'leyra_board_' + id.toLowerCase().replace(/[^a-z0-9]+/g, '_');
const target = id => '#build-score?character=' + encodeURIComponent(id);
const valid = id => Object.hasOwn(boards, id);
const memory = new Map();
const queues = new Map();
const star = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.85 6.46.9-4.7 4.56 1.16 6.44L12 17.68l-5.72 3.07 1.16-6.44-4.7-4.56 6.46-.9L12 3z"/></svg>';

function read(scope) {
  try {
    const raw = JSON.parse(localStorage.getItem(scope) ?? 'null');
    if (Array.isArray(raw)) return new Set(raw.filter(valid));
  } catch {}
  return new Set(memory.get(scope));
}
function save(scope, ids) {
  memory.set(scope, new Set(ids));
  try { localStorage.setItem(scope, JSON.stringify([...ids])); return true; }
  catch { return false; }
}
function node(tag, className, label) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (label) el.textContent = label;
  return el;
}
function toggle(id, liked, pending) {
  const button = node('button', 'leaderboard-like');
  button.type = 'button';
  button.dataset.boardLike = id;
  updateToggle(button, liked, pending);
  button.innerHTML = star;
  return button;
}
function updateToggle(button, liked, pending) {
  const id = button.dataset.boardLike;
  button.setAttribute('aria-pressed', String(liked));
  button.setAttribute('aria-label', 'Favorite ' + boards[id].label);
  button.title = liked ? 'Remove from favorites' : 'Add to favorites';
  button.setAttribute('aria-disabled', String(pending));
}
function card(id, selected, liked, pending) {
  const board = boards[id];
  const item = node('div', 'leaderboard-favorite-chip ranking-element--' + board.element);
  const a = node('a', 'leaderboard-favorite-link');
  a.href = target(id);
  if (selected === id) a.setAttribute('aria-current', 'page');
  if (board.image) {
    const img = node('img');
    img.src = board.image;
    img.setAttribute('data-fallback', '');
    img.alt = '';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    a.append(img);
  }
  a.append(node('span', '', board.label));
  item.append(a, toggle(id, liked, pending));
  return item;
}

export function connectLeaderboardFavorites(root, getAccount, selected = '') {
  const abort = new AbortController();
  const { signal } = abort;
  const pickers = [...root.querySelectorAll('[data-leaderboard-picker]')];
  const slot = root.querySelector('[data-board-like-slot]');
  const trayByPicker = pickers.map(picker => picker.querySelector('[data-leaderboard-favorites]'));
  const options = pickers.flatMap(picker => [...picker.querySelectorAll('[data-board-option]')]);
  const statuses = [...pickers, slot?.parentElement].filter(Boolean).map(container => {
    const status = node('span', 'leaderboard-favorite-status');
    status.setAttribute('role','status');
    container.append(status);
    return status;
  });
  const panels = trayByPicker.filter(Boolean).map(container => {
    const heading = node('h3', '', 'Favorites');
    const strip = node('div', 'leaderboard-favorite-strip');
    container.append(heading, strip);
    return {container, strip};
  });
  let owner, scope, sync, ids = new Set(), pending = false, revision = 0;
  const announce = message => {
    for (const status of statuses) {
      status.textContent = message;
      status.classList.toggle('has-message', message.startsWith('Could not'));
    }
  };
  function render() {
    if (signal.aborted) return;
    const focused = document.activeElement?.closest('[data-board-like]');
    const focusedId = focused?.dataset.boardLike;
    const focusedPicker = focused?.closest('[data-leaderboard-picker]');
    const focusedTray = focused?.closest('[data-leaderboard-favorites]');
    for (const {container, strip} of panels) {
      container.hidden = !ids.size;
      strip.replaceChildren(...[...ids].reverse().map(id => card(id, selected, true, pending)));
    }
    for (const option of options) {
      const id = option.dataset.boardOption;
      if (!valid(id)) continue;
      if (ids.has(id)) option.setAttribute('data-board-pinned', '');
      else option.removeAttribute('data-board-pinned');
      const button = option.querySelector('[data-board-like]');
      if (button) updateToggle(button, ids.has(id), pending);
      else option.append(toggle(id, ids.has(id), pending));
    }
    if (slot && valid(slot.dataset.boardLikeSlot)) {
      const id = slot.dataset.boardLikeSlot;
      const button = slot.querySelector('[data-board-like]');
      if (button) updateToggle(button, ids.has(id), pending);
      else slot.append(toggle(id, ids.has(id), pending));
    }
    if (focusedPicker && focusedId && (focusedTray || (ids.has(focusedId) && !focusedPicker.hasAttribute('data-picker-filtered')))) {
      const area = ids.has(focusedId) ? focusedPicker.querySelector('[data-leaderboard-favorites]') : focusedPicker;
      const substitute = [...area.querySelectorAll('[data-board-like]')].find(button => button.dataset.boardLike === focusedId)
        ?? focusedPicker.querySelector('input[type="search"]');
      substitute?.focus({preventScroll:true});
    }
  }
  async function refresh() {
    if (signal.aborted) return;
    const account = getAccount();
    const nextOwner = account?.currentUser();
    const nextScope = nextOwner ? key + ':' + nextOwner : key;
    if (scope !== nextScope) {
      scope = nextScope;
      owner = nextOwner;
      sync = Boolean(owner && account?.leaderboardSyncEnabled);
      pending = false;
      ids = read(scope);
      announce('');
      render();
    }
    if (!sync || pending) return;
    const request = ++revision;
    const expectedOwner = owner;
    try {
      await queues.get(expectedOwner)?.catch(() => {});
      const data = await account.fetchLeaderboardFavorites(expectedOwner);
      if (signal.aborted || revision !== request || getAccount()?.currentUser() !== expectedOwner) return;
      ids = new Set(Object.keys(boards).filter(id => data?.[boardKey(id)] === true));
      save(scope, ids);
      announce('');
      render();
    } catch {
      if (!signal.aborted && revision === request) announce('Could not load synced favorites. Showing this browser’s last copy.');
    }
  }
  async function modify(changes) {
    if (pending || signal.aborted) return;
    const account = getAccount();
    const expectedOwner = owner;
    if (account?.currentUser() !== expectedOwner) return void refresh();
    const currentScope = scope;
    const before = new Set(ids);
    for (const [id, on] of changes) on ? ids.add(id) : ids.delete(id);
    const isAdd = changes.some(([, on]) => on);
    if (!sync) {
      const persisted = save(scope, ids);
      render();
      announce(persisted ? (isAdd ? 'Added to favorites in this browser.' : 'Removed from favorites.') : 'Could not save to this browser. Changes last until reload.');
      return;
    }
    ++revision;
    pending = true;
    render();
    announce('Saving favorite…');
    const patch = Object.fromEntries(changes.map(([id, on]) => [boardKey(id), on]));
    const work = (queues.get(owner) ?? Promise.resolve()).catch(() => {}).then(async () => {
      if (account.currentUser() !== expectedOwner || !account.leaderboardSyncEnabled) throw new Error('Account changed');
      await account.update(patch, expectedOwner);
    });
    queues.set(owner, work);
    try {
      await work;
      if (signal.aborted || scope !== currentScope || getAccount()?.currentUser() !== expectedOwner) return;
      save(scope, ids);
      announce(isAdd ? 'Saved to your Leyra account.' : 'Removed from your Leyra account.');
    } catch {
      if (signal.aborted || scope !== currentScope) return;
      ids = before;
      announce('Could not sync favorites. Please try again.');
    } finally {
      if (queues.get(expectedOwner) === work) queues.delete(expectedOwner);
      if (!signal.aborted && scope === currentScope) {
        pending = false;
        render();
      }
    }
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-board-like]');
    if (button && valid(button.dataset.boardLike)) {
      const id = button.dataset.boardLike;
      void modify([[id, !ids.has(id)]]);
    } else if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.target.closest('.leaderboard-favorite-link')?.closest('dialog[open]')?.close();
    }
  }, {signal});
  root.addEventListener('leyra:leaderboard-session-ready', refresh, {signal});
  window.addEventListener('storage', e => { if (!pending && (e.key === scope || e.key === key || e.key === null)) {
    ids = read(scope);
    render();
  } }, {signal});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void refresh(); }, {signal});
  void refresh();
  return () => abort.abort();
}
