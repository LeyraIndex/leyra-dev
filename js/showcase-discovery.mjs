export const showcaseCardLimit = 12;
const discoverySorts = ['updated', 'name', 'rank', 'builds', 'achievements'];

export function shuffleShowcases(rows, previous = '', random = Math.random) {
  const keys = new Set();
  const picks = rows.filter(row => {
    const key = row?.id ?? row?.demoId;
    if (!key || keys.has(key)) return false;
    keys.add(key);
    return true;
  });
  for (let i = picks.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [picks[i], picks[j]] = [picks[j], picks[i]];
  }
  if (picks.length > 1 && (picks[0].id ?? picks[0].demoId) === previous) picks.push(picks.shift());
  return picks.slice(0, showcaseCardLimit);
}

export function createShowcaseDiscovery(random = Math.random) {
  const offsets = new Map();
  let lastSort = '';
  let lastDemo = '', lastLive = '';
  return {
    demo(rows) {
      const shown = shuffleShowcases(rows, lastDemo, random);
      if (shown.length) lastDemo = shown[0].demoId;
      return { rows: shown };
    },
    async live(fetchRows) {
      const choices = discoverySorts.filter(sort => sort !== lastSort);
      const sort = choices[Math.floor(random() * choices.length)];
      lastSort = sort;
      const offset = offsets.get(sort) ?? 0;
      let cursor = offset;
      let page = await fetchRows({ sort, offset });
      if (offset && !page.rows?.length) {
        cursor = 0;
        page = await fetchRows({ sort, offset: 0 });
      }
      offsets.set(sort, page.hasMore ? Math.min(cursor + 20, 100000) : 0);
      const shown = shuffleShowcases(page.rows ?? [], lastLive, random);
      if (shown.length) lastLive = shown[0].id;
      return { rows: shown };
    },
  };
}
