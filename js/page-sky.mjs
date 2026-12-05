const classicSkies = Object.freeze({
  home: 'home', players: 'players', users: 'profile', myprofile: 'profile',
  builds: 'build', saved: 'saved', 'build-score': 'rankings', leaderboards: 'leaderboards',
  'tier-list': 'tier-list', achievements: 'achievements', characters: 'characters',
  weapons: 'weapons', artifacts: 'artifacts', announcements: 'announcements', changelog: 'changelog',
  about: 'about', settings: 'settings', profileedit: 'settings', support: 'support', admin: 'admin',
});
const quietSkies = Object.freeze({
  ...classicSkies, events:'events', database:'database', 'my-collection':'collection',
});
export function skyForRoute(section, id, classic = false) {
  if (section === 'players' && id) return 'uid';
  if (!classic && section === 'tools') {
    if (['wish','wish-counter'].includes(id)) return 'wish';
    if (['calculator','material-planner'].includes(id)) return 'calculator';
    return 'progress';
  }
  const skies = classic ? classicSkies : quietSkies;
  return Object.hasOwn(skies, section) ? skies[section] : 'home';
}
