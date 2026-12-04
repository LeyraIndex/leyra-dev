export const talentSlots = Object.freeze(['Normal Attack', 'Elemental Skill', 'Elemental Burst']);
const caps = [1, 1, 2, 4, 6, 8, 10];

export function calculateTalentPlan(ranges, data, characterId) {
  const out = { materials:new Map(), mora:0, minStage:0, missing:false, requested:false };
  const entry = data?.byCharacter?.[characterId];
  const schedule = data?.schedules?.[entry?.[0]];
  for (const [index, slot] of talentSlots.entries()) {
    const { from = 1, to = 1 } = ranges?.[index] ?? {};
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > 10 || to < from) {
      return { ...out, error: slot + ': choose a target between the current base level and level 10.' };
    }
    if (from === to) continue;
    out.requested = true;
    out.minStage = Math.max(out.minStage, caps.findIndex(cap => cap >= to));
    for (let level = from + 1; level <= to; level++) {
      const row = data?.steps?.[schedule?.[level - 2]];
      if (!Array.isArray(row) || !row.some(([id]) => id === 202)) { out.missing = true; continue; }
      for (const [id, count] of row) {
        if (id === 202) out.mora += count;
        else {
          const key = String(id);
          out.materials.set(key, (out.materials.get(key) ?? 0) + count);
        }
      }
    }
  }
  return out;
}

export function mergePlannerMaterials(ascension, talents) {
  const totals = new Map(ascension);
  for (const [id, count] of talents) totals.set(id, (totals.get(id) ?? 0) + count);
  return totals;
}

export const talentAscensionNote = stage => stage ? [20, 40, 50, 60, 70, 80, 90][stage - 1] : null;
