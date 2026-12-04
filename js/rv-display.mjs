// UI scale only. Rankings, tiers and artifact evaluation still use raw values out of 100.
export const rvDisplayMax = 110;
export function rvDisplayPoints(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return null;
  return Number(value) * rvDisplayMax / 100;
}
