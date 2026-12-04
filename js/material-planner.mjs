import { browserCollection } from './collection-data.mjs';
import { escapeText as e } from './views.mjs?v=20261202.110';
import { availableStages, calculatePlan, persistPlanner, remaining, restorePlanner } from './material-plan.mjs';

const format = new Intl.NumberFormat('en-GB');
const amount = (value, partial = false) => value === null ? 'Unknown' : (partial ? '≥ ' : '') + format.format(value);
const catalogueUrl = new URL('../assets/data/material-planner.json', import.meta.url);

export async function showMaterialPlanner(root, active) {
  root.innerHTML = `<header class="page-heading game-heading"><h1>Material Planner</h1></header>
    <div class="planner-layout">
      <form class="panel planner-inputs" aria-label="Character progression">
        <label class="game-filter" for="planner-character">Character</label>
        <select id="planner-character" name="character" disabled><option value="">Choose a character</option></select>
        <p data-catalogue-status role="status">Loading character data…</p>
        <div class="planner-progression">
          <fieldset><legend>Current</legend>
            <label class="game-filter">Current level<input name="from" type="number" min="1" max="90" step="1"></label>
            <label class="game-filter">Current ascension<select name="fromStage" aria-label="Current ascension"></select></label>
            <p data-suggestion></p>
          </fieldset>
          <fieldset><legend>Target</legend>
            <label class="game-filter">Target level<input name="to" type="number" min="1" max="90" step="1"></label>
            <label class="game-filter">Target ascension<select name="toStage" aria-label="Target ascension"></select></label>
          </fieldset>
        </div>
        <p>At a level cap, choose whether the character has already ascended. EXP starts at the beginning of the current level.</p>
        <p role="status" data-storage-status></p>
      </form>
      <section class="panel planner-result" aria-label="Requirements">
        <h2>Requirements</h2>
        <div data-plan-results><p>Choose a character to plan levels and ascension.</p></div>
      </section>
    </div>`;
  const form = root.querySelector('form');
  const results = root.querySelector('[data-plan-results]');
  const catalogueStatus = root.querySelector('[data-catalogue-status]');
  const storageStatus = root.querySelector('[data-storage-status]');
  const suggestion = root.querySelector('[data-suggestion]');
  let state = { selected: '', plans: new Map(), stock: new Map() };
  try { state = restorePlanner(); }
  catch { storageStatus.textContent = 'Saved plans could not be read.'; }

  let catalogue;
  try {
    const response = await fetch(catalogueUrl, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Catalogue unavailable');
    catalogue = await response.json();
    if (!Array.isArray(catalogue?.characters)) throw new Error('Catalogue unavailable');
    if (active()) catalogueStatus.textContent = '';
  } catch {
    catalogue = null;
    if (active()) catalogueStatus.textContent = 'Character catalogue unavailable. Saved plans can still be edited.';
  }
  if (!active()) return;

  const characters = new Map((catalogue?.characters ?? []).map(row => [row.id, row]));
  for (const id of new Set([state.selected, ...state.plans.keys()])) {
    if (id && !characters.has(id)) characters.set(id, { id, name: id + ' (catalogue unavailable)' });
  }
  const fields = form.elements;
  for (const { id, name } of characters.values()) fields.character.add(new Option(name, id));
  fields.character.disabled = characters.size === 0;
  fields.character.value = state.selected;
  if (!fields.character.value) state.selected = '';

  function save() {
    try { persistPlanner(state); }
    catch { storageStatus.textContent = 'This browser could not save the plan.'; }
  }

  function stages(field, level, value) {
    const choices = availableStages(level);
    field.replaceChildren();
    if (choices.length !== 1) field.add(new Option(choices.length ? 'Choose stage' : '—', ''));
    for (const stage of choices) field.add(new Option('Stage ' + stage, stage));
    field.value = choices.length === 1 ? choices[0] : choices.includes(value) ? value : '';
    field.disabled = choices.length < 2;
  }

  function requirements() {
    const plan = state.plans.get(state.selected);
    if (!plan) {
      results.innerHTML = '<p>Choose a character to plan levels and ascension.</p>';
      return;
    }
    const result = calculatePlan(plan, characters.get(state.selected), catalogue?.exp);
    if (result.error) {
      results.innerHTML = `<p role="status">${e(result.error)}</p>`;
      return;
    }
    const rows = [
      ['exp', 'Character EXP', result.exp, false],
      ['mora', 'Mora', result.mora, result.missingCosts],
      ...[...result.materials].map(([id, value]) => [
        'item-' + id, catalogue?.materials?.[id] ?? 'Material #' + id, value, result.missingCosts,
      ]),
    ];
    results.innerHTML = `${result.missingCosts || result.exp === null ?
      '<p class="planner-unknown" role="status">Some catalogue data is missing. Unknown totals or known minimums (≥) are shown below.</p>' : ''}
      <p class="planner-note">Enter stock in EXP units, Mora or item counts. Leveling Mora excludes EXP item overflow.</p>
      <ul class="planner-stock">
        ${rows.map(([key, name, required, partial]) => `<li data-stock-row>
          <strong>${e(name)}</strong>
          <span><small>Required</small>${e(amount(required, partial))}</span>
          <label><small>Stock</small><input type="number" min="0" step="1" max="9007199254740991"
            aria-label="${e(name)} stock" data-stock="${e(key)}" data-required="${required ?? ''}" data-partial="${partial}"
            value="${state.stock.get(key) ?? ''}"></label>
          <span><small>Missing</small><output>${e(amount(required === null ? null : remaining(required, state.stock.get(key)), partial))}</output></span>
        </li>`).join('')}
      </ul>
      <details class="planner-steps"><summary>Progression steps</summary>
        ${result.steps.length ? `<ol>${result.steps.map(step => step.type === 'level'
          ? `<li>Level ${step.from} → ${step.to} · ${e(amount(step.exp))} EXP</li>`
          : `<li>Ascend to stage ${step.stage} at level ${step.level}${step.complete ? '' : ' · Materials unknown'}</li>`).join('')}</ol>`
          : '<p>You have already reached this target.</p>'}
      </details>`;
  }

  function loadCharacter() {
    const selected = state.selected;
    let plan = state.plans.get(selected);
    suggestion.textContent = '';
    if (selected && !plan) {
      let level;
      try { level = browserCollection().collection.characters[selected]?.level; }
      catch { /* A missing or unreadable collection does not prevent planning. */ }
      if (availableStages(level).length) suggestion.textContent = 'Level suggested from My Collection.';
      else if (level > 90) suggestion.textContent = 'The level in My Collection is outside this planner’s range.';
      plan = { from: availableStages(level).length ? level : level > 90 ? null : 1, to: 90 };
      state.plans.set(selected, plan);
    }
    fields.from.value = plan?.from ?? '';
    fields.to.value = plan?.to ?? '';
    fields.from.disabled = fields.to.disabled = !plan;
    stages(fields.fromStage, plan?.from, plan?.fromStage);
    stages(fields.toStage, plan?.to, plan?.toStage);
    update();
  }

  function update() {
    if (state.selected) {
      const fieldValue = field => field.value === '' ? null : Number(field.value);
      state.plans.set(state.selected, Object.fromEntries(
        ['from', 'fromStage', 'to', 'toStage'].map(key => [key, fieldValue(fields[key])])));
    }
    requirements();
  }

  form.addEventListener('submit', event => event.preventDefault());
  fields.character.addEventListener('change', () => {
    state.selected = fields.character.value;
    loadCharacter();
    save();
  });
  for (const key of ['from', 'to']) {
    fields[key].addEventListener('input', () => {
      stages(fields[key + 'Stage'], Number(fields[key].value));
      if (key === 'from') suggestion.textContent = '';
      update();
      save();
    });
    fields[key + 'Stage'].addEventListener('change', () => {
      update();
      save();
    });
  }
  results.addEventListener('input', event => {
    const input = event.target.closest('[data-stock]');
    if (!input || !input.validity.valid) return;
    const { stock, required, partial } = input.dataset;
    if (input.value === '') state.stock.delete(stock);
    else state.stock.set(stock, Number(input.value));
    input.closest('[data-stock-row]').querySelector('output').value =
      amount(required === '' ? null : remaining(Number(required), state.stock.get(stock)), partial === 'true');
    save();
  });

  loadCharacter();
}
