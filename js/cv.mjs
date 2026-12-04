// Individual artifact ratings use substat CV, in percentage points.
export const slots = ['Flower','Plume','Sands','Goblet','Circlet'];
export function artifactCV(artifact) {
  if (!Array.isArray(artifact?.substats)) return null;
  let cv = 0;
  const seen = new Set();
  for (const entry of artifact.substats) {
    if (!Array.isArray(entry) || typeof entry[0] !== 'string' || entry.length < 2) return null;
    const [label, raw] = entry;
    const key = String(label).toUpperCase().replace(/[^A-Z]/g,'');
    const weight = key === 'CRITRATE' ? 2 : key === 'CRITDMG' || key === 'CRITDAMAGE' ? 1 : 0;
    if (!weight) continue;
    if (seen.has(weight)) return null;
    seen.add(weight);
    const value = Number(String(raw).trim().replace(/%$/, ''));
    if (!Number.isFinite(value) || value < 0 || raw == null || String(raw).trim() === '') return null;
    cv += weight * value;
  }
  return Math.round(cv * 10) / 10;
}
// Crit main stats exclude one crit substat, reducing the 5-star ceiling by one roll.
// Keep the raw CV intact; these thresholds affect the individual artifact's rating only.
export function artifactRating(cv, mainStat) {
  if (cv == null) return '—';
  const critMain = /^CRIT\s+(?:Rate|DMG|Damage)\s+\d+(?:\.\d+)?\s*%$/i.test(String(mainStat ?? '').trim());
  const [godlike, elite, excellent, good, average] = critMain ? [43, 34, 30, 24, 15] : [50, 40, 35, 28, 18];
  return cv >= godlike ? 'Godlike' : cv >= elite ? 'Elite' : cv >= excellent ? 'Excellent' : cv >= good ? 'Good' : cv >= average ? 'Average' : 'Poor';
}
export function buildCV(build) {
  const values = slots.map(slot => artifactCV(build?.artifacts?.[slot]));
  return values.some(value => value === null) ? null : Math.round(values.reduce((a,b)=>a+b,0)*10)/10;
}
export function totalArtifactCV(build) {
  const substatCV = buildCV(build);
  if (substatCV === null) return null;
  let total = substatCV;
  for (const slot of slots) {
    const mainStat = build.artifacts[slot].mainStat;
    if (typeof mainStat !== 'string' || !mainStat.trim()) return null;
    const crit = mainStat.trim().match(/^CRIT (Rate|DMG|Damage) (\d+(?:\.\d+)?)\s*%$/i);
    if (crit) total += Number(crit[2]) * (crit[1].toLowerCase() === 'rate' ? 2 : 1);
  }
  return Math.round(total * 10) / 10;
}
export function rankBuilds(builds) {
  const ranked = builds.map(build => ({ build, cv: buildCV(build) }))
    .filter(row => row.cv !== null).sort((a, b) => b.cv - a.cv);
  let rank = 0;
  return ranked.map((row, index) => {
    if (row.cv !== ranked[index - 1]?.cv) rank = index + 1;
    return { ...row, rank };
  });
}
