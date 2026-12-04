import { uidRegion } from './regions.mjs';

export const uidProfileRoute = route => {
  const part = String(route ?? '').replace(/^#/, '').split('?', 1)[0].split('/');
  return part.length === 2 && (part[0] === 'players' || part[0] === 'showcase') && uidRegion(part[1]) ? part[1] : '';
};

// Only resolve profiles already in the public directory. Never import on navigation.
export async function resolveIndexedUid(api, uid) {
  if (!uidRegion(uid)) return null;
  const query = uid.slice(-4);
  for (let offset = 0; offset < 100; offset += 20) {
    const { rows = [], hasMore = false } = await api('players', { query, offset });
    const row = rows.find(row => row.uid === uid && /^p-[a-f0-9]{32}$/.test(row.id));
    if (row) {
      const match = await api('profile', { id: row.id });
      return match?.uid === uid ? match : null;
    }
    if (!hasMore || !rows.length) break;
  }
  return null;
}
