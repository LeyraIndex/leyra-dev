const skies = Object.freeze({
  home: 'home', players: 'players', users: 'profile', myprofile: 'profile',
  builds: 'build', saved: 'saved', 'build-score': 'rankings', leaderboards: 'leaderboards',
  'tier-list': 'tier-list', achievements: 'achievements', characters: 'characters',
  weapons: 'weapons', artifacts: 'artifacts', announcements: 'announcements', changelog: 'changelog',
  about: 'about', settings: 'settings', profileedit: 'settings', support: 'support', admin: 'admin',
});

export function skyForRoute(section, id) {
  if (section === 'players' && id) return 'uid';
  return Object.hasOwn(skies, section) ? skies[section] : 'home';
}
