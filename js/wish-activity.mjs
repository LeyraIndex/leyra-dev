const day = 86_400_000;
const dateKey = time => time.slice(0, 10);
const startOfDay = time => Date.parse(dateKey(time) + 'T00:00:00Z');
const firstOfMonth = value => {
  const date = new Date(value);
  date.setUTCDate(1);
  return date.getTime();
};
const shiftMonths = (value, months) => {
  const date = new Date(value);
  const desired = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
  date.setUTCDate(Math.min(desired, date.getUTCDate()));
  return date.getTime();
};
const shortDate = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'short', timeZone:'UTC' });
const shortMonth = new Intl.DateTimeFormat('en-GB', { month:'short', timeZone:'UTC' });
const fullDate = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });

export function collectWishActivity(pulls) {
  const days = new Map();
  let oldest = Infinity, latest = -Infinity;
  for (const { time } of pulls) {
    const date = startOfDay(time);
    if (!Number.isFinite(date)) continue;
    oldest = Math.min(oldest, date);
    latest = Math.max(latest, date);
    days.set(date, (days.get(date) ?? 0) + 1);
  }
  if (!days.size) return null;
  const ranges = [];
  for (let index = 0; ; index++) {
    const months = [0, 1, 3, 6][index] ?? (index - 3) * 12;
    const label = ['1 week', '1 month', '3 months', '6 months'][index] ??
      ((index - 3) + ((index === 4) ? ' year' : ' years'));
    const start = months ? shiftMonths(latest, -months) : latest - 6 * day;
    const id = months ? months + 'm' : '7d';
    ranges.push({ id, label, start, months });
    if (start <= oldest) break;
  }
  return { days, latest, ranges };
}

export function wishActivityPeriod(activity, requested) {
  if (!activity) return null;
  const { days, latest, ranges } = activity;
  const range = ranges.find(({ id }) => id === requested) ??
    ranges.find(({ id }) => id === '6m') ?? ranges.at(-1);
  const { start, months } = range;
  const monthStep = Math.max(1, Math.ceil(months / 24));
  const monthBuckets = months >= 3;
  const buckets = [];
  for (let index = 0, from = start; from <= latest; index++) {
    const next = monthBuckets
      ? shiftMonths(firstOfMonth(start), (index + 1) * monthStep)
      : from + (months ? 7 : 1) * day;
    const to = Math.min(latest, next - day);
    const monthLabel = date => shortMonth.format(date) + ' ’' + String(new Date(date).getUTCFullYear()).slice(-2);
    const label = monthBuckets ? (monthStep > 1 && firstOfMonth(from) !== firstOfMonth(to)
      ? monthLabel(from) + '–' + shortMonth.format(to) : monthLabel(from)) : shortDate.format(from);
    buckets.push({ from, to, label, dates: fullDate.format(from) + (to === from ? '' : ' – ' + fullDate.format(to)), total: 0 });
    from = next;
  }
  for (const [date, count] of days) {
    if (date < start || date > latest) continue;
    const bucket = buckets.find(({ from, to }) => date >= from && date <= to);
    if (bucket) bucket.total += count;
  }
  return { range, buckets, total: buckets.reduce((sum, bucket) => sum + bucket.total, 0) };
}
