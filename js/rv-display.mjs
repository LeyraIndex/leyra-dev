// UI only. Rank order, tiers and artifact evaluation always use raw RV.
const rvDisplayScale = 115;
export const rvDisplayMax = 99;
export function rvDisplayPoints(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return null;
  return Number(value) * rvDisplayScale / 100;
}
export function rvDisplayScore(value) {
  const points = rvDisplayPoints(value);
  return points === null ? null : Math.min(rvDisplayMax, points);
}
