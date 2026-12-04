import { buildDocument, buildJsonLimit, buildStorageKey, localBuilds, parseBuildJson, storeBuild } from './build-json.mjs';
import { cardText as e, displayStat, personalCard } from './personal-card.mjs?v=20261204.leyra-dev-own-element-bonus';

export function connectBuildJson(button, build, status) {
  const menu = document.createElement('details');
  menu.className = 'build-download-options';
  menu.innerHTML = `<summary class="button" aria-label="Download options" title="Download options">▾</summary>
    <div><button class="button" type="button" data-export-json>Export Build JSON</button>
    <a class="button" href="#local-builds">Import Build JSON</a></div>`;
  button.after(menu);
  menu.querySelector('[data-export-json]').onclick = () => {
    try {
      const file = new Blob([JSON.stringify(buildDocument(build), null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'leyra-build-v1.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      menu.open = false;
    } catch (error) {
      status.textContent = error.message;
    }
  };
  menu.onkeydown = event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  };
}

function localCard(build, settings, title) {
  const values = rows => (rows ?? []).map(([label, value]) =>
    `<div><dt>${e(label)}</dt><dd>${e(displayStat(value))}</dd></div>`).join('');
  return personalCard(build, settings, false, title) + `
    <details class="panel details local-build-values">
      <summary>Equipment and stats</summary>
      ${build.stats?.length ? `<h3>Character stats</h3><dl class="facts">${values(build.stats)}</dl>` : ''}
      ${Object.entries(build.artifacts).map(([slot, artifact]) => `<h3>${e(slot)} · ${e(artifact.name)}</h3>
        ${artifact.mainStat ? `<p>${e(artifact.mainStat)}</p>` : ''}
        ${artifact.substats?.length ? `<dl class="facts">${values(artifact.substats)}</dl>` : ''}`).join('')}
    </details>`;
}

export function showLocalBuilds(root, active) {
  root.innerHTML = `<div class="page-heading"><h1>Local Builds</h1>
    <p>Imported builds are stored privately in this browser.</p></div>
    <div class="local-build-controls">
      <button type="button" class="button primary" data-choose-build>Import Build JSON</button>
      <input type="file" accept=".json,application/json" hidden data-local-file>
      <label data-local-picker hidden>Local build <select></select></label>
    </div>
    <p role="status" data-local-status></p>
    <div data-local-build-card></div>
    <dialog class="local-build-preview" aria-labelledby="local-build-preview-title"></dialog>`;
  const file = root.querySelector('[data-local-file]');
  const picker = root.querySelector('[data-local-picker]');
  const select = picker.querySelector('select');
  const status = root.querySelector('[data-local-status]');
  const result = root.querySelector('[data-local-build-card]');
  const dialog = root.querySelector('dialog.local-build-preview');
  let builds;
  let request = 0;
  const settings = { showName: false, showUid: false };

  function showSelected() {
    const build = builds.get(select.value);
    result.innerHTML = build ? localCard(build, settings) : '<p>No builds imported in this browser.</p>';
  }

  function refresh(key) {
    builds = localBuilds();
    picker.hidden = !builds.size;
    select.replaceChildren(...[...builds].map(([id, build], index) =>
      new Option(`${build.name}${build.level == null ? '' : ' · Lv. ' + build.level} · ${index + 1}`, id)));
    if (builds.has(key)) select.value = key;
    showSelected();
  }

  select.onchange = showSelected;
  root.querySelector('[data-choose-build]').onclick = () => file.click();
  file.onchange = async () => {
    const [selected] = file.files;
    file.value = '';
    if (!selected) return;
    const ticket = ++request;
    try {
      if (selected.size > buildJsonLimit) throw new Error('Choose a build JSON file up to 64 KiB.');
      const document = parseBuildJson(await selected.text());
      const key = await buildStorageKey(document);
      if (!active() || request !== ticket) return;
      const duplicate = localStorage.getItem(key) !== null;
      status.textContent = '';
      dialog.innerHTML = `<h2 id="local-build-preview-title">Review build import</h2>
        ${duplicate ? '<p>This build is already in your browser.</p>' : ''}
        ${localCard(document.build, settings, 'local-build-card-preview')}
        <p role="status" data-import-error></p>
        <div class="actions">
          <button type="button" class="button" data-cancel autofocus>Cancel</button>
          <button type="button" class="button primary" data-import>${duplicate ? 'Open local build' : 'Import build'}</button>
        </div>`;
      const cancel = dialog.querySelector('[data-cancel]');
      const apply = dialog.querySelector('[data-import]');
      cancel.onclick = () => dialog.close();
      dialog.oncancel = event => { if (apply.disabled) event.preventDefault(); };
      apply.onclick = async () => {
        if (!active() || apply.disabled) return;
        apply.disabled = cancel.disabled = true;
        try {
          const saved = await storeBuild(document);
          if (!active()) return;
          refresh(saved.key);
          dialog.close();
          status.textContent = saved.added ? 'Build imported into this browser.' : 'Opened the existing local build.';
        } catch {
          if (active()) dialog.querySelector('[data-import-error]').textContent = 'The browser could not save this build.';
        } finally {
          apply.disabled = cancel.disabled = false;
        }
      };
      dialog.showModal();
    } catch (error) {
      if (active() && request === ticket) status.textContent = error instanceof SyntaxError ?
        'This file does not contain valid JSON.' : error.message;
    }
  };

  try { refresh(); }
  catch { status.textContent = 'Local builds could not be read in this browser.'; }
}
