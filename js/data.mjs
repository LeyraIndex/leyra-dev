export const previousRelease = {
  version: '0.1.0 Alpha',
  date: '2026-12-01',
  title: 'The Leyra foundation',
  summary: 'The first public alpha introduces the European profile directory and character build interface.',
  changes: {
    Added: [
      'Home with profile search, indexing status and project updates.',
      'Searchable player directory with masked UIDs and public showcases.',
      'Character catalogue filters and detailed build layouts.',
    ],
    Prepared: [
      'Discord account menu and Genshin UID linking interface.',
      'Data provider boundary for future profile and build indexing.',
    ],
  },
};

export function isPublicId(value) {
  return typeof value === 'string' && /^[a-z][a-z0-9_-]*$/i.test(value);
}

export function publicUid(uid) {
  return typeof uid === 'string' && /^\d{9,10}$/.test(uid) ? uid : '—';
}

export function maskedUid(lastFour) {
  return /^\d{4}$/.test(lastFour ?? '') ? `XXXXX${lastFour}` : '—';
}

export const showcaseRelease = {
  version: '0.2.0 Alpha',
  date: '2026-12-01',
  title: 'The Showcase Update',
  summary: 'Explore the Enka character catalogue, inspect artifact CV, and share a compact Leyra build card.',
  changes: {
    Showcase: ['Personal build cards with a character selector, display settings, and high-resolution PNG export.', 'Artifact CV breakdowns use substats only.', 'Enka Tooltips v2 adds Genshin equipment, talent, and constellation details.'],
    Catalogue: ['Search by character name and filter by element, weapon type, and rarity.'],
    Profiles: ['Endgame progress, account statistics, and character friendship badges.'],
    Account: ['Discord sign-in with persistent Supabase sessions and an account menu.'],
    Index: ['Saved public showcases with one-click manual refresh after Enka’s cooldown.'],
  },
};

export const savedBuildRelease = {
  version: '0.2.2 Alpha',
  date: '2026-12-02',
  title: 'The Saved Builds Update',
  summary: 'Keep earlier characters from your showcase and save named snapshots of your favorite builds.',
  changes: {
    Showcase: ['Refreshes retain the latest imported build for each character.', 'Current Builds shows only characters in the latest in-game showcase.'],
    'Saved Builds': ['Verified owners can save multiple named snapshots per character.', 'Saved builds keep their original gear and stats when the profile refreshes.', 'Owners can rename, delete, or change visibility. Public builds have shareable links.'],
  },
};

export const profileRelease = {
  version: '0.2.3 Alpha',
  date: '2026-12-02',
  title: 'The Profile Update',
  summary: 'Create a Leyra profile with your own username, artwork, and featured builds.',
  changes: {
    Profiles: ['Customize your username, display name, profile picture, banner, and biography.',
      'Choose whether your profile and verified Genshin accounts are public.'],
    Showcase: ['Feature current, retained, and named saved builds from verified accounts.',
      'Verified Genshin profiles link to their owners’ Leyra profiles when visible.'],
  },
};

export const administrationRelease = {
  version: '0.2.4 Alpha',
  date: '2026-12-02',
  title: 'The Administration Update',
  summary: 'Leyra adds a protected administration workspace, profile reports and private support tickets.',
  changes: {
    Administration: ['Manage Member accounts, verified Genshin links and data-removal requests.', 'Record administrative changes in an audit log.'],
    Support: ['Submit profile reports and open private support tickets.'],
    Operations: ['Owner controls for feature availability, registrations and maintenance mode.'],
  },
};

export const mobileRelease = {
  version: '0.2.5 Alpha',
  date: '2026-12-02',
  title: 'The Mobile Update',
  summary: 'A smartphone navigation drawer, easier account access, and a dedicated mobile Character Build Card.',
  changes: {
    Navigation: ['Open player search, page navigation or account actions from the compact mobile header.'],
    Showcase: ['Read character stats and artifacts in a stacked mobile layout. PNG downloads retain the desktop layout.'],
    Profiles: ['Improved touch controls, profile banners, settings and administration layouts.'],
  },
};

export const homepageRelease = {
  version:'0.2.6 Alpha',
  date:'2026-12-02',
  title:'The Homepage Update',
  summary:'A new home for Genshin showcases, character discovery and your Leyra account.',
  changes:{
    Homepage:['Find players by UID or name and browse characters by element.', 'Explore an example Build Card and open your verified accounts and saved builds.'],
    Administration:['Draft, preview and publish announcements with audited staff controls.', 'Platform totals are restricted to Administration.'],
  },
};

export const databaseRelease = {
  version:'0.2.7 Alpha',
  date:'2026-12-02',
  title:'The Database Update',
  summary:'Explore characters, weapons and artifact sets in Leyra’s game database.',
  changes:{
    Database:['Browse English game data with search, filters and detailed item pages.', 'Explore level progression, talent scaling, refinements and available ascension materials.'],
    Showcase:['Open matching game database entries from build actions.'],
    Administration:['Synchronize published game data, inspect runs and restore the previous release.'],
  },
};

export const achievementsRelease = {
  version:'0.2.8 Alpha',
  date:'2026-12-02',
  title:'The Achievements Update',
  summary:'Track Genshin achievements privately across verified accounts.',
  changes:{
    Tracking:['Browse original categories and stages, track Primogems and keep progress synced across devices.'],
    'Quick actions':['Complete or reset categories, filtered results or selected achievements in batches with confirmation and Undo.'],
    Portability:['Import progress from Leyra JSON or local Paimon.moe exports and export a Leyra backup.'],
  },
};

export const teyvatHomepageRelease = {
  version:'0.3.0 Alpha',
  date:'2026-12-05',
  title:'The Teyvat Homepage Update',
  summary:'Explore Teyvat through rotating landscapes and preview the featured Event Wish characters on the Leyra homepage.',
  changes:{
    Homepage:['Seven regional panoramas with individually framed desktop views and compact mobile playback controls.'],
    'Events & Banners':['Featured wish characters use official artwork where available, rotating every five seconds with a soft crossfade.'],
  },
};

export const release = {
  version:'0.3.1 Alpha',
  date:'2026-12-05',
  title:'Homepage Loading Polish',
  summary:'A cleaner homepage loading preview and refined desktop framing for Mondstadt and Inazuma.',
  changes:{
    Homepage:['Separate title and description placeholders keep the loading view readable at every screen size.','Mondstadt and Inazuma have updated desktop framing.'],
  },
};
