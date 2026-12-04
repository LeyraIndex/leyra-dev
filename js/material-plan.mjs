export const ascensionCaps = [20, 40, 50, 60, 70, 80, 90];
export const plannerKey = 'leyra.material-planner.v1';
export const moraId = '202';

export function availableStages(level) {
  if (!Number.isInteger(level) || level < 1 || level > 90) return [];
  return ascensionCaps.flatMap((cap, stage) =>
    level >= (ascensionCaps[stage - 1] ?? 1) && level <= cap ? [stage] : []);
}

export function remaining(required, stock) {
  return Math.max(0, required - (Number.isSafeInteger(stock) && stock > 0 ? stock : 0));
}

function levelCost(expCurve, from, to) {
  let total = 0;
  for (let level = from; level < to; level++) {
    const exp = expCurve?.[level - 1];
    if (!Number.isSafeInteger(exp) || exp <= 0) return null;
    total += exp;
  }
  return total;
}

export function calculatePlan({ from, fromStage, to, toStage }, character, expCurve) {
  const currentStages = availableStages(from);
  const targetStages = availableStages(to);
  if (!currentStages.length || !targetStages.length) return { error: 'Enter whole levels from 1 to 90.' };
  if (!currentStages.includes(fromStage) || !targetStages.includes(toStage)) {
    return { error: 'Choose a compatible ascension stage at each level cap.' };
  }
  if (to < from || toStage < fromStage) return { error: 'The target must be at or above the starting level and stage.' };

  const steps = [];
  const materials = new Map();
  let current = from;
  let ascensionMora = 0;
  let missingCosts = false;
  for (let stage = fromStage; stage <= toStage; stage++) {
    const end = stage === toStage ? to : ascensionCaps[stage];
    if (current < end) steps.push({ type: 'level', from: current, to: end, exp: levelCost(expCurve, current, end) });
    current = end;
    if (stage === toStage) break;

    const costs = character?.ascension?.[stage + 1];
    const valid = Array.isArray(costs) && costs.length > 0 && costs.every(row =>
      Array.isArray(row) && /^[1-9]\d{0,9}$/.test(row[0]) && Number.isSafeInteger(row[1]) && row[1] > 0);
    const complete = valid && costs.some(([id]) => id === moraId);
    steps.push({ type: 'ascend', level: end, stage: stage + 1, complete });
    if (!complete) missingCosts = true;
    if (!valid) continue;
    for (const [id, quantity] of costs) {
      if (id === moraId) ascensionMora += quantity;
      else materials.set(id, (materials.get(id) ?? 0) + quantity);
    }
  }
  const exp = levelCost(expCurve, from, to);
  // Leveling charges one Mora per five EXP applied, before any EXP item overflow.
  const mora = exp === null ? null : exp / 5 + ascensionMora;
  return { steps, exp, mora, materials, missingCosts };
}

export function restorePlanner(storage = localStorage) {
  const saved = JSON.parse(storage.getItem(plannerKey) ?? 'null');
  if (saved?.version !== 1 || !Array.isArray(saved.plans) || !Array.isArray(saved.stock)) {
    return { selected: '', plans: new Map(), stock: new Map() };
  }
  return {
    selected: typeof saved.selected === 'string' ? saved.selected : '',
    plans: new Map(saved.plans.filter(row => Array.isArray(row) && typeof row[0] === 'string' &&
      row[1] && typeof row[1] === 'object')),
    stock: new Map(saved.stock.filter(row => Array.isArray(row) && typeof row[0] === 'string' &&
      Number.isSafeInteger(row[1]) && row[1] >= 0)),
    ...(saved.travelerForms && typeof saved.travelerForms === 'object' &&
      !Array.isArray(saved.travelerForms) ? { travelerForms: saved.travelerForms } : {}),
    ...(/^c-1000000[57]$/.test(saved.travelerBase) ? { travelerBase: saved.travelerBase } : {}),
  };
}

export function persistPlanner(state, storage = localStorage) {
  storage.setItem(plannerKey, JSON.stringify({
    version: 1, selected: state.selected, plans: [...state.plans], stock: [...state.stock],
    ...(state.travelerForms ? { travelerForms: state.travelerForms } : {}),
    ...(state.travelerBase ? { travelerBase: state.travelerBase } : {}),
  }));
}

export const xpBooks = Object.freeze([
  Object.freeze({ id: '104003', name: 'Hero’s Wit', xp: 20000 }),
  Object.freeze({ id: '104002', name: 'Adventurer’s Experience', xp: 5000 }),
  Object.freeze({ id: '104001', name: 'Wanderer’s Advice', xp: 1000 }),
]);

// Experience cannot carry over an ascension cap. Round each leveling step up
// independently, then use the largest books possible within that rounded total.
export function planXpBooks(steps) {
  const totals = [0, 0, 0];
  let overflow = 0;
  for (const step of steps) {
    if (step.type !== 'level') continue;
    if (!Number.isSafeInteger(step.exp) || step.exp < 0) return null;
    let left = Math.ceil(step.exp / 1000) * 1000;
    overflow += left - step.exp;
    for (const [index, book] of xpBooks.entries()) {
      const count = Math.floor(left / book.xp);
      totals[index] += count;
      left -= count * book.xp;
    }
  }
  return { counts: totals, overflow };
}


// HoYoLAB-style planning estimate: convert total XP to purple books once.
// Using only purple books in-game can require separate rounding at caps.
export function estimateHerosWit(exp) {
  return Number.isSafeInteger(exp) && exp >= 0 ? Math.ceil(exp / xpBooks[0].xp) : null;
}
