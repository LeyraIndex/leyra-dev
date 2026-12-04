import { escapeText as e } from './views.mjs?v=20261204.leyra-dev-preview-picker';
import { icon } from './icons.mjs';
import { bannerOrder, banners, bannerSummary, maxWishFileBytes, mergeWishFile, parseWishFile } from './wish-data.mjs';
import { loadWishes, saveWishes } from './wish-storage.mjs';
import { assignPaimonUids, readPaimonExport } from './wish-paimon.mjs';
import { wishItems } from './wish-items.mjs';
import { demoWishes } from './wish-demo.mjs';

const pageSize = 25;
const bannerIcons = { '301': 'users', '302': 'sword', '200': 'star', '500': 'clock', '100': 'spark' };
const itemName = wish => wish?.name ?? (wish?.itemId ? 'Item #' + wish.itemId : 'Unknown item');
const displayName = wish => wish ? itemName(wish) : '—';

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
      <div class="wish-account-row">
        <label class="game-filter" for="wish-account">Genshin account</label>
        <select id="wish-account" data-wish-account aria-label="Genshin account">
          ${accounts.map((account,index) => `<option value="${account.uid}"${account.uid === selected ? ' selected' : ''}>
            ${demo ? 'Demo profile ' + (index + 1) : 'UID ' + account.uid}</option>`).join('')}
        </select>
        <p>Counts reflect the history available in this browser.</p>
      </div>
      <div class="wish-banners" aria-label="Banner overview"></div>
      <section class="panel wish-history" data-wish-history></section>` :
      `<section class="panel wish-empty"><h2>Import your wish history</h2>
      <p>Choose a Leyra backup, a Paimon.moe Settings JSON export, or a UIGF v4 Genshin JSON file. You can review each account before saving.</p></section>`;
    if (!accounts.length) return;
    renderBanner(focus);
  }

  function renderBanner(focus) {
    const account = saved.document.accounts.find(account => account.uid === selected);
    const summaries = new Map(bannerOrder.map(key => [key, bannerSummary(account, key)]));
    dashboard.querySelector('.wish-banners').innerHTML = bannerOrder.map(key => {
      const row = summaries.get(key);
      return `<button class="panel wish-banner" type="button" data-banner="${key}" aria-pressed="${key === banner}">
        <span class="wish-banner-name">${icon(bannerIcons[key], 18)} ${banners[key]}</span>
        <span class="wish-metrics">
          <span><small>Recorded pulls</small><strong>${row.pulls.length.toLocaleString('en-GB')}</strong></span>
          <span><small>5★ pity</small><strong class="wish-metric-gold">${row.pity ?? '—'}</strong></span>
          <span><small>Since last 4★</small><strong class="wish-metric-purple">${row.sinceFour ?? '—'}</strong></span>
        </span>
        <span class="wish-last"><small>Latest 5★</small><strong>${e(displayName(row.lastFive))}</strong></span>
      </button>`;
    }).join('') + activityMarkup(account.pulls);
    const { pulls, pity } = summaries.get(banner);
    const list = pulls.slice().reverse().slice(page * pageSize, (page + 1) * pageSize);
    const pageCount = Math.max(1, Math.ceil(pulls.length / pageSize));
    dashboard.querySelector('[data-wish-history]').innerHTML = `<div class="wish-history-heading">
      <div><h2>${banners[banner]} history</h2>
        ${pity === null && pulls.length ? '<p>5★ pity needs continuous history from a recorded 5★ through the latest wish, with known rarities.</p>' : ''}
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
    renderBanner();
  });
  dashboard.addEventListener('click', event => {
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
      ${paimon ? '<p>Paimon.moe does not export original wish IDs. Reimports of this format are matched by item, time and occurrence. Overlapping history with original IDs is not merged.</p>' : ''}
      <ul class="wish-preview-accounts">${preview.map((row, i) => {
        const account = incoming.accounts[i];
        const available = bannerOrder.filter(key => account.pulls.some(wish => wish.banner === key));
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
    const snapshot = mergeWishFile({ accounts: [] }, saved.document).document;
    const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leyra-wishes-v1.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
