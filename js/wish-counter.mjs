import { escapeText as e } from './views.mjs?v=20261204.leyra-dev-preview-picker';
import { icon } from './icons.mjs';
import { api } from './api.mjs';
import { isGameAsset } from './game.mjs';
import { regionLabel, uidRegion } from './regions.mjs';
import { resolveIndexedUid } from './uid-profile-route.mjs?v=20261204.leyra-dev-showcase-path';
import { bannerOrder, banners, bannerSummary, maxWishFileBytes, mergeWishFile, parseWishFile } from './wish-data.mjs?v=20261205.wish-paimon-stats';
import { loadWishes, saveWishes } from './wish-storage.mjs?v=20261205.wish-paimon-stats';
import { assignPaimonUids, readPaimonExport } from './wish-paimon.mjs?v=20261205.wish-paimon-stats';
import { wishItems } from './wish-items.mjs';
import { demoWishes } from './wish-demo.mjs';

function downloadWishBackup(documentSnapshot) {
  const snapshot = mergeWishFile({ accounts: [] }, documentSnapshot).document;
  const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'leyra-wishes-v1.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const identityKey = uid => 'leyra.wish-showcase.v1.' + uid;
const maxIdentityAge = 7 * 86400_000;
function publicIdentity(profile) {
  const avatar = isGameAsset(profile?.avatar) ? profile.avatar.replace(/UI_AvatarIcon_Side_Xiao\.png$/, 'UI_AvatarIcon_Xiao.png') : '';
  return { name: typeof profile?.name === 'string' ? profile.name.trim().slice(0, 80) : '',
    avatar, namecard: isGameAsset(profile?.namecard) ? profile.namecard : '' };
}
function cachedIdentity(uid) {
  try {
    const cached = JSON.parse(localStorage.getItem(identityKey(uid)));
    const age = Date.now() - cached?.at;
    if (Number.isFinite(age) && age >= 0 && age < maxIdentityAge) return publicIdentity(cached);
  } catch { /* Optional display metadata must never block local wishes. */ }
  return null;
}
const pageSize = 25;
const statsBanners = bannerOrder.filter(key => key !== '100');
const bannerIcons = { '301': 'users', '302': 'sword', '200': 'star', '500': 'clock', '100': 'spark' };
const itemName = wish => wish?.name ?? (wish?.itemId ? 'Item #' + wish.itemId : 'Unknown item');
const displayName = wish => wish ? itemName(wish) : '—';
const wishCount = (imported, exact, recorded) => {
  if (imported !== null) return `<span title="Paimon.moe backup value">${imported}<span class="sr-only"> from Paimon.moe backup</span></span>`;
  return exact ?? (recorded === null ? '—' : '≈' + recorded);
};

function activityMarkup(pulls) {
  const months = new Map();
  for (const {time} of pulls) {
    const month=time.slice(0,7);
    months.set(month, (months.get(month) ?? 0) + 1);
  }
  const last=[...months.keys()].sort().at(-1);
  if (!last) return '';
  const [year,month]=last.split('-').map(Number);
  const label=new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'});
  const recent=Array.from({length:6},(_,i)=>{
    const date=new Date(Date.UTC(year,month-6+i,1));
    const key=date.toISOString().slice(0,7);
    return {key,label:label.format(date),total:months.get(key)??0};
  });
  const peak=Math.max(1,...recent.map(x=>x.total));
  return `<section class="panel wish-activity"><h2>Wish activity</h2><p>Six months through the latest imported pull.</p>
    <ol aria-label="Monthly pull counts">${recent.map(({key,label,total})=>`<li aria-label="${key}: ${total} pulls" title="${key}: ${total} pulls">
      <span class="wish-chart-count" aria-hidden="true">${total}</span>
      <span class="wish-chart-track" aria-hidden="true"><span style="--wish-bar:${Math.round(total/peak*100)}%"></span></span>
      <span aria-hidden="true">${label}</span>
    </li>`).join('')}</ol></section>`;
}

export function showWishCounter(root, active, {demo = false} = {}) {
  root.innerHTML = `<header class="page-heading game-heading wish-heading">
      <div><h1>Wish Counter</h1><p>${demo ? 'Demo · Fictional pulls, not saved' : 'Your Genshin wish history stays in this browser.'}</p></div>
      <div class="wish-actions">
        ${demo ? '<a class="button primary" href="#tools/wish">Back to my wishes</a>' : '<a class="button" href="#tools/wish?demo=1">Try sample data</a>'}
        <button class="button" type="button" data-export-wishes ${demo ? 'hidden' : 'disabled'}>Export JSON</button>
        <button class="button primary" type="button" data-import-wishes ${demo ? 'hidden' : 'disabled'}>Import JSON</button>
        <input type="file" accept=".json,application/json" hidden data-wish-file>
      </div>
    </header>
    <p role="status" data-wish-status></p>
    <div data-wish-dashboard></div>
    <dialog class="wish-dialog" aria-labelledby="wish-import-title"></dialog>`;
  const dashboard = root.querySelector('[data-wish-dashboard]');
  const dialog = root.querySelector('.wish-dialog');
  const status = root.querySelector('[data-wish-status]');
  const fileInput = root.querySelector('[data-wish-file]');
  const importButton = root.querySelector('[data-import-wishes]');
  const exportButton = root.querySelector('[data-export-wishes]');
  let saved;
  let selected, banner = '301', page = 0;
  let importRequest = 0;
  const identities = new Map(), pendingIdentities = new Map(), identityMessages = new Map();
  const identityFor = uid => {
    if (demo) return null;
    if (!identities.has(uid)) identities.set(uid, cachedIdentity(uid));
    return identities.get(uid);
  };

  function renderAccount() {
    const host = dashboard.querySelector('[data-wish-identity]');
    const accountIndex = saved.document.accounts.findIndex(account => account.uid === selected);
    if (!host || accountIndex < 0) return;
    const id = identityFor(selected);
    const name = demo ? 'Demo profile ' + (accountIndex + 1) : id?.name || 'Genshin account';
    const region = demo ? null : uidRegion(selected);
    const pending = pendingIdentities.has(selected);
    const canLoad = !demo && Boolean(region);
    host.innerHTML = `<div class="wish-account-card">
        ${id?.namecard ? `<img class="wish-namecard" src="${e(id.namecard)}" alt="" referrerpolicy="no-referrer" draggable="false">` : ''}
        <div class="wish-account-identity">
          <span class="wish-account-portrait" aria-hidden="true">${icon('users', 28)}${id?.avatar ?
            `<img src="${e(id.avatar)}" alt="" referrerpolicy="no-referrer" draggable="false">` : ''}</span>
          <div class="wish-account-copy"><span class="wish-account-kicker">${demo ? 'Sample data' : 'Wish history'}</span>
            <h2>${e(name)}</h2>
            <div class="wish-identity-meta">${demo ? '' : `<span class="wish-uid-chip">UID ${selected}</span>${region ?
              `<span class="region-tag region-tag--${e(region)}">${e(regionLabel(region))}</span>` : ''}`}</div>
          </div>
        </div>
        ${canLoad && !id ? `<div class="wish-account-art-action">
          <button type="button" class="button" data-load-wish-identity ${pending ? 'disabled' : ''}>${pending ? 'Loading Showcase…' : 'Load Showcase artwork'}</button>
          <small>Looks up this UID in Leyra’s public Showcases. Pulls stay local.</small>
        </div>` : ''}
      </div>
      <p class="wish-identity-status" role="status">${e(identityMessages.get(selected) ?? '')}</p>`;
    for (const img of host.querySelectorAll('img')) {
      img.addEventListener('error', () => img.remove(), { once: true });
    }
  }

  async function loadIdentity() {
    const uid = selected;
    if (demo || !uidRegion(uid) || pendingIdentities.has(uid) || identityFor(uid)) return;
    const requested = Symbol('showcase');
    pendingIdentities.set(uid, requested);
    identityMessages.delete(uid);
    renderAccount();
    try {
      // Only a user click reaches the anonymous, read-only public directory.
      const profile = await resolveIndexedUid((action, options) => api(action, options, ''), uid);
      if (!active() || pendingIdentities.get(uid) !== requested) return;
      if (!profile) {
        identityMessages.set(uid, 'No public Leyra Showcase was found for this UID.');
        return;
      }
      const identity = publicIdentity(profile);
      if (!identity.avatar && !identity.namecard) {
        identityMessages.set(uid, 'This public Showcase has no available profile artwork.');
        return;
      }
      identities.set(uid, identity);
      try { localStorage.setItem(identityKey(uid), JSON.stringify({ ...identity, at: Date.now() })); } catch {}
      identityMessages.set(uid, 'Showcase artwork loaded.');
    } catch {
      if (active() && pendingIdentities.get(uid) === requested)
        identityMessages.set(uid, 'Showcase artwork could not be loaded. Try again in a moment.');
    } finally {
      if (pendingIdentities.get(uid) === requested) {
        pendingIdentities.delete(uid);
        if (active()) {
          const identity = identities.get(uid);
          const picker = dashboard.querySelector('[data-wish-account]');
          const option = picker && Array.from(picker.options).find(row => row.value === uid);
          if (option && identity?.name) option.textContent = identity.name + ' · UID ' + uid;
          if (selected === uid) renderAccount();
        }
      }
    }
  }

  async function refreshStorage() {
    try {
      const snapshot = await loadWishes();
      if (!active()) return false;
      saved = snapshot;
      selected = saved.document.accounts.some(account => account.uid === selected) ?
        selected : saved.document.accounts[0]?.uid;
      return true;
    } catch {
      status.textContent = 'Saved wishes could not be read. Browser data has been preserved.';
      return false;
    }
  }

  function render(focus) {
    const accounts = saved.document.accounts;
    exportButton.disabled = demo || !accounts.length;
    dashboard.innerHTML = accounts.length ? `
      <section class="wish-account-section" aria-label="Active wish account">
        <div data-wish-identity></div>
        <div class="wish-account-row">
          ${accounts.length > 1 ? `<label class="game-filter wish-account-switch" for="wish-account"><span>Switch account</span>
            <select id="wish-account" data-wish-account aria-label="Switch account">
              ${accounts.map((account,index) => {
                const known = identityFor(account.uid)?.name;
                const label = demo ? 'Demo profile ' + (index + 1) : (known ? known + ' · ' : '') + 'UID ' + account.uid;
                return `<option value="${account.uid}"${account.uid === selected ? ' selected' : ''}>${e(label)}</option>`;
              }).join('')}
            </select></label>` : ''}
          <p>≈ means estimated from imported wishes.</p>
          ${demo ? '' : '<button class="button wish-danger wish-delete-trigger" type="button" data-delete-wishes>' + icon('trash', 16) + ' Delete history</button>'}
        </div>
      </section>
      <div class="wish-banners" aria-label="Banner overview"></div>
      <section class="panel wish-history" data-wish-history></section>` :
      `<section class="panel wish-empty"><h2>Import your wish history</h2>
      <p>Choose a Leyra backup, a Paimon.moe Settings JSON export, or a UIGF v4 Genshin JSON file. You can review each account before saving.</p></section>`;
    if (!accounts.length) return;
    renderAccount();
    renderBanner(focus);
  }

  function renderBanner(focus) {
    const account = saved.document.accounts.find(account => account.uid === selected);
    const summaries = new Map(statsBanners.map(key => [key, bannerSummary(account, key)]));
    dashboard.querySelector('.wish-banners').innerHTML = statsBanners.map(key => {
      const row = summaries.get(key);
      return `<button class="panel wish-banner" type="button" data-banner="${key}" aria-pressed="${key === banner}">
        <span class="wish-banner-name">${icon(bannerIcons[key], 18)} ${banners[key]}</span>
        <span class="wish-metrics">
          <span><small>Recorded pulls</small><strong>${row.pulls.length.toLocaleString('en-GB')}</strong></span>
          <span><small>5★ pity</small><strong class="wish-metric-gold">${wishCount(row.importedPity, row.pity, row.recordedSinceFive)}</strong></span>
          <span><small>${row.importedFour !== null ? '4★ Pity' : 'Since last 4★'}</small><strong class="wish-metric-purple">${wishCount(row.importedFour, row.sinceFour, row.recordedSinceFour)}</strong></span>
        </span>
        <span class="wish-last"><small>Latest 5★</small><strong>${e(displayName(row.lastFive))}</strong></span>
      </button>`;
    }).join('') + activityMarkup(account.pulls);
    const { pulls, pity, sinceFour, recordedSinceFive, recordedSinceFour, importedPity, importedFour } = summaries.get(banner);
    const estimated = (importedPity === null && pity === null && recordedSinceFive !== null) ||
      (importedFour === null && sinceFour === null && recordedSinceFour !== null);
    const unknown = (importedPity === null && recordedSinceFive === null) ||
      (importedFour === null && recordedSinceFour === null);
    const list = pulls.slice().reverse().slice(page * pageSize, (page + 1) * pageSize);
    const pageCount = Math.max(1, Math.ceil(pulls.length / pageSize));
    dashboard.querySelector('[data-wish-history]').innerHTML = `<div class="wish-history-heading">
      <div><h2>${banners[banner]} history</h2>
        ${estimated ? '<p>≈ counts imported pulls only. Missing pulls can change the true count.</p>' : ''}
        ${importedPity !== null || importedFour !== null ? '<p>Imported pity values are from your Paimon.moe backup.</p>' : ''}
        ${pulls.length && unknown ? '<p>— means there is no recorded 5★ or 4★ to count from, or a more recent wish has unknown rarity.</p>' : ''}
      </div>
      ${pageCount > 1 ? `<div class="wish-pagination" aria-label="History pagination">
        <button class="button" type="button" data-page-step="-1" ${page === 0 ? 'disabled' : ''}>Previous</button>
        <span>${page + 1} / ${pageCount}</span>
        <button class="button" type="button" data-page-step="1" ${page + 1 === pageCount ? 'disabled' : ''}>Next</button>
      </div>` : ''}
    </div>
    ${list.length ? `<ul class="wish-pulls">${list.map(wish => `<li>
      <span class="wish-rarity" data-rarity="${wish.rank ?? ''}">${wish.rank ? wish.rank + '★' : 'Unknown'}</span>
      <strong>${e(itemName(wish))}</strong><time>${e(wish.time)}</time>
    </li>`).join('')}</ul>` : '<p>No wishes for this banner.</p>'}`;
    if (focus) dashboard.querySelector(focus)?.focus();
  }

  dashboard.addEventListener('change', event => {
    if (!event.target.matches('[data-wish-account]')) return;
    selected = event.target.value;
    page = 0;
    renderAccount();
    renderBanner();
  });
  dashboard.addEventListener('click', event => {
    if (event.target.closest('[data-load-wish-identity]')) {
      void loadIdentity();
      return;
    }
    if (!demo && event.target.closest('[data-delete-wishes]')) {
      void confirmDelete();
      return;
    }
    const bannerButton = event.target.closest('[data-banner]');
    const pageButton = event.target.closest('[data-page-step]');
    if (bannerButton) {
      banner = bannerButton.dataset.banner;
      page = 0;
      renderBanner(`[data-banner="${banner}"]`);
    } else if (pageButton) {
      page += Number(pageButton.dataset.pageStep);
      renderBanner('[data-page-step]:not([disabled])');
    }
  });

  async function confirmDelete() {
    const uid = selected;
    if (demo || !uid || dialog.open || !await refreshStorage() || dialog.open) return;
    const snapshot = saved;
    const account = snapshot.document.accounts.find(account => account.uid === uid);
    if (!account || selected !== uid) {
      status.textContent = 'This account is no longer selected or saved. Nothing was deleted.';
      render();
      return;
    }
    dialog.innerHTML = `<form>
      <h2 id="wish-import-title">Delete wish history for UID ${uid}?</h2>
      <p class="wish-delete-warning"><strong>This is permanent.</strong> All ${account.pulls.length.toLocaleString('en-GB')} saved wishes and their stats for this UID will be removed from this browser. Other UIDs will not be affected.</p>
      <p>Save a JSON backup somewhere safe before deleting. You can only restore this history by importing a backup or your original wish data.</p>
      <label class="wish-coverage"><input type="checkbox" name="confirm-delete" required> I understand that this history will be permanently deleted.</label>
      <p role="status" data-preview-status></p>
      <div class="wish-actions">
        <button class="button" type="button" data-cancel autofocus>Cancel</button>
        <button class="button" type="button" data-backup>Download JSON backup</button>
        <button class="button wish-danger" type="submit" disabled>Delete UID ${uid} history</button>
      </div>
    </form>`;
    const form = dialog.querySelector('form');
    const cancel = form.querySelector('[data-cancel]');
    const backup = form.querySelector('[data-backup]');
    const confirm = form.elements.namedItem('confirm-delete');
    const apply = form.querySelector('[type=submit]');
    cancel.onclick = () => dialog.close();
    backup.onclick = () => downloadWishBackup(snapshot.document);
    confirm.onchange = () => { apply.disabled = !confirm.checked; };
    dialog.oncancel = event => { if (cancel.disabled) event.preventDefault(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!active() || apply.disabled || !confirm.checked) return;
      apply.disabled = cancel.disabled = backup.disabled = confirm.disabled = true;
      try {
        const document = { ...snapshot.document,
          accounts: snapshot.document.accounts.filter(account => account.uid !== uid) };
        const revision = await saveWishes(snapshot.revision, document);
        if (!active()) return;
        saved = { revision, document };
        identities.delete(uid);
        pendingIdentities.delete(uid);
        identityMessages.delete(uid);
        try { localStorage.removeItem(identityKey(uid)); } catch {}
        selected = document.accounts[0]?.uid;
        page = 0;
        dialog.close();
        status.textContent = 'Wish history deleted for UID ' + uid + '.';
        render();
        (dashboard.querySelector('[data-wish-account]') ?? dashboard.querySelector('[data-load-wish-identity]') ?? importButton).focus();
      } catch {
        if (active()) form.querySelector('[data-preview-status]').textContent =
          'Nothing was deleted. Close this dialog and reopen it to review the latest saved data.';
      } finally {
        cancel.disabled = false;
      }
    };
    dialog.showModal();
  }

  function confirmPaimonUids(accounts) {
    dialog.innerHTML = `<form>
      <h2 id="wish-import-title">Assign Paimon.moe accounts</h2>
      <p>These wishes stay in this browser. Check the UID for each account before continuing.</p>
      <ul class="wish-preview-accounts">${accounts.map((account, index) => `<li><strong>${e(account.label)}</strong>
        <p>${account.pulls.length.toLocaleString('en-GB')} wishes</p>
        ${account.uid ? `<p>UID ${account.uid} (from the export)</p>` :
          `<label class="game-filter" for="wish-paimon-uid-${index}">Genshin UID</label>
           <input id="wish-paimon-uid-${index}" name="uid-${index}" type="text" inputmode="numeric"
            pattern="[1-9][0-9]{8,9}" maxlength="10" required autocomplete="off">`}</li>`).join('')}</ul>
      <p role="status" data-preview-status></p>
      <div class="wish-actions">
        <button class="button" type="button" data-cancel>Cancel</button>
        <button class="button primary" type="submit">Review import</button>
      </div>
    </form>`;
    const form = dialog.querySelector('form');
    form.querySelector('[data-cancel]').onclick = () => dialog.close();
    dialog.oncancel = null;
    form.onsubmit = event => {
      event.preventDefault();
      try {
        const input = new FormData(form);
        const incoming = assignPaimonUids(accounts, accounts.map((_, index) =>
          String(input.get('uid-' + index) ?? '').trim()));
        previewImport(incoming, true);
      } catch (error) {
        form.querySelector('[data-preview-status]').textContent = error.message;
      }
    };
    dialog.showModal();
  }

  function previewImport(incoming, paimon = false) {
    const { preview } = mergeWishFile(saved.document, incoming);
    const needsTargetConfirmation = Boolean(selected && preview.some(row => row.uid !== selected));
    dialog.innerHTML = `<form>
      <h2 id="wish-import-title">Review wish import</h2>
      ${paimon ? '<p>Paimon.moe does not export original wish IDs. Reimports of this format are matched by item, time and occurrence. Overlapping history with original IDs is not merged. Available pity counters are kept for matching histories.</p>' : ''}
      <ul class="wish-preview-accounts">${preview.map((row, i) => {
        const account = incoming.accounts[i];
        const available = statsBanners.filter(key => account.pulls.some(wish => wish.banner === key));
        return `<li><strong>UID ${row.uid}</strong>
          <p>${row.added} new · ${row.duplicates} duplicate · ${row.previous} previously saved · ${row.total} after import</p>
          ${available.length ? `<details><summary>Confirm continuous banner history</summary>
            <p>Select only banners where this file contains every wish between its first and last record.</p>
            ${available.map(key => `<label class="wish-coverage"><input type="checkbox" name="complete" value="${row.uid}:${key}"> ${banners[key]}</label>`).join('')}
          </details>` : ''}</li>`;
      }).join('')}</ul>
      ${needsTargetConfirmation ? `<label class="wish-coverage"><input type="checkbox" name="confirm-targets" required>
        I checked the listed destination UIDs. My currently displayed UID is ${selected}.</label>` : ''}
      <p role="status" data-preview-status></p>
      <div class="wish-actions">
        <button class="button" type="button" data-cancel autofocus>Cancel</button>
        <button class="button primary" type="submit">Apply import</button>
      </div>
    </form>`;
    const form = dialog.querySelector('form');
    const cancel = form.querySelector('[data-cancel]');
    const apply = form.querySelector('[type=submit]');
    cancel.onclick = () => dialog.close();
    dialog.oncancel = event => { if (cancel.disabled) event.preventDefault(); };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!active() || apply.disabled) return;
      const complete = new Set(new FormData(form).getAll('complete'));
      apply.disabled = cancel.disabled = true;
      try {
        const { document } = mergeWishFile(saved.document, incoming, complete);
        const revision = await saveWishes(saved.revision, document);
        if (!active()) return;
        saved = { revision, document };
        selected = incoming.accounts[0]?.uid ?? selected;
        page = 0;
        dialog.close();
        status.textContent = 'Wish history saved in this browser.';
        render();
      } catch (error) {
        if (active()) form.querySelector('[data-preview-status]').textContent = error.message;
      } finally {
        apply.disabled = cancel.disabled = false;
      }
    };
    if (!dialog.open) dialog.showModal();
    else cancel.focus();
  }

  importButton.onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    const [file] = fileInput.files;
    fileInput.value = '';
    if (!file) return;
    const request = ++importRequest;
    try {
      if (file.size > maxWishFileBytes) throw new Error('Choose a JSON file up to 40 MiB.');
      const raw = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      const paimon = readPaimonExport(raw, wishItems);
      const incoming = paimon ? null : parseWishFile(raw);
      if (!active() || request !== importRequest) return;
      if (!paimon && !incoming.accounts.some(account => account.pulls.length)) throw new Error('This file contains no Genshin wishes.');
      if (!await refreshStorage() || request !== importRequest) return;
      status.textContent = '';
      render();
      if (paimon?.some(account => !account.uid)) confirmPaimonUids(paimon);
      else if (paimon) previewImport(assignPaimonUids(paimon, []), true);
      else previewImport(incoming);
    } catch (error) {
      if (active() && request === importRequest) status.textContent = error instanceof SyntaxError ?
        'This file does not contain valid JSON.' : error.message;
    }
  };
  exportButton.onclick = async () => {
    if (!await refreshStorage()) return;
    render();
    downloadWishBackup(saved.document);
  };

  if (demo) {
    const document = demoWishes();
    saved = { revision:null, document };
    selected = document.accounts[0].uid;
    render();
    return;
  }
  void refreshStorage().then(ready => {
    if (!ready) return;
    importButton.disabled = false;
    render();
  });
}
