// UI only. Rank order, tiers and artifact evaluation always use raw RV.
export const rvDisplayMax = 115;
export function rvDisplayPoints(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return null;
  return Number(value) * rvDisplayMax / 100;
}
export function rvDisplayScore(value) {
  const points = rvDisplayPoints(value);
  return points === null ? null : Math.min(points, 99);
}
