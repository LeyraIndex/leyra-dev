// The calendar is curated from official announcements. Server timestamps are
// wall time on fixed game clocks; UTC+8 web deadlines do not follow the picker.
export const calendarVerified = '2026-12-05';
export const servers = {
  europe: { name: 'Europe', offset: 1, zone: 'UTC+1' },
  america: { name: 'America', offset: -5, zone: 'UTC−5' },
  asia: { name: 'Asia', offset: 8, zone: 'UTC+8' },
  tw: { name: 'TW / HK / MO', offset: 8, zone: 'UTC+8' },
};
// HoYoverse CDN banners from the linked in-game notices.
const artRoot = "https://sdk.hoyoverse.com/upload/ann/";
const wishNotice = 'https://genshin.hoyoverse.com/en/news/detail/167370';
// Official character portraits for the verified phase, available even if the feed is down.
const portraitRoot = 'https://act-webstatic.hoyoverse.com/hk4e/e20200928calculate/item_icon/';
const wishPortraits = {
  10000126: { id:'10000126', name:"Zibai", rarity:5, icon:portraitRoot + '6966dc8c/b7ea76f3f77eec4997dad6576c183939.png' },
  10000127: { id:'10000127', name:"Illuga", rarity:4, icon:portraitRoot + '6966dc8c/64666707baedabc3e6a7d80738d24730.png' },
  10000121: { id:'10000121', name:"Aino", rarity:4, icon:portraitRoot + '68c0b17a/cfec735e9e867016be94f500e9dae122.png' },
  10000027: { id:'10000027', name:"Ningguang", rarity:4, icon:portraitRoot + '699e3449/3ae1f1d40773cd13d361e329a7efd887.png' },
  10000130: { id:'10000130', name:"Linnea", rarity:5, icon:portraitRoot + '69d58c7d/d1c44e49e1fcfdf9474ba6c2d2c9369d.png' },
  10000111: { id:'10000111', name:"Varesa", rarity:5, icon:portraitRoot + '67e3357c/34596fcb08c5c4b4e91379507e75dba7.png' },
  10000104: { id:'10000104', name:"Chasca", rarity:5, icon:portraitRoot + '67c7f6c8/c009627a0c0289646a10d41779001b9d.png' },
  10000103: { id:'10000103', name:"Xilonen", rarity:5, icon:portraitRoot + '67c7f6c8/7c047dce3a1be70baa30f28111222e38.png' },
  10000102: { id:'10000102', name:"Mualani", rarity:5, icon:portraitRoot + '67c7f6c8/1fa9d9e4780785e7ab6c2ac10e556527.png' },
  10000101: { id:'10000101', name:"Kinich", rarity:5, icon:portraitRoot + '67c7f6c8/ec67809641b4f1d2d2e87bc0e1e88b93.png' },
};
const wishRoster = (...ids) => ids.map(id=>wishPortraits[id]);
const wishWeaponIcons = {
  11519: { id: "11519", name: "Lightbearing Moonshard", rarity: 5, icon: portraitRoot + "6966dc8c/fa2ac4d5a0238fb674c44670652fc284.png" },
  15516: { id: "15516", name: "Golden Frostbound Oath", rarity: 5, icon: portraitRoot + "69d58c7d/f2f6618938b4163623b68daf1b165fe0.png" },
  12427: { id: "12427", name: "Portable Power Saw", rarity: 4, icon: portraitRoot + "67c7f6c8/f849ee063b4aafdf78deae9ef0cbf39f.png" },
  15427: { id: "15427", name: "Range Gauge", rarity: 4, icon: portraitRoot + "67c7f6c8/52be43b8c0cdd1fa06c1a756777a6e93.png" },
  11403: { id: "11403", name: "Sacrificial Sword", rarity: 4, icon: portraitRoot + "67c7f6c8/8d40dcb0e8e25ad6c5940095fa6984ab.png" },
  13407: { id: "13407", name: "Favonius Lance", rarity: 4, icon: portraitRoot + "67c7f6c8/7db45b7a84bb80468aaf0f5f430e9bdc.png" },
  14409: { id: "14409", name: "Eye of Perception", rarity: 4, icon: portraitRoot + "67c7f6c8/811ff594eebe6cc05f12e02662803239.png" },
  14519: { id: "14519", name: "Vivid Notions", rarity: 5, icon: portraitRoot + "67e3357c/db3c23247fa556442b7d1fdd5e4a4fb6.png" },
  15514: { id: "15514", name: "Astral Vulture's Crimson Plumage", rarity: 5, icon: portraitRoot + "67c7f6c8/afac47d999995ce3577c7034ff277c44.png" },
  11516: { id: "11516", name: "Peak Patrol Song", rarity: 5, icon: portraitRoot + "67c7f6c8/192f70211e4456786ebb3cb0c9222e43.png" },
  14516: { id: "14516", name: "Surf's Up", rarity: 5, icon: portraitRoot + "67c7f6c8/ad90ce11f6af2cf1db44380af745e4ec.png" },
  12513: { id: "12513", name: "Fang of the Mountain King", rarity: 5, icon: portraitRoot + "67c7f6c8/a9184535c8743e8da52fa2debd54f7d8.png" },
};
const weaponRoster = (...ids) => ids.map(id=>wishWeaponIcons[id]);
const phaseTwo = { version: '7.2', phase: 'Phase II', source: wishNotice, start: '2026-11-24T18:00', end: '2026-12-15T14:59' };
const temperTitle = 'To Temper Thyself and Journey Far';
export const temperCover = new URL('../assets/event-art/temper-thyself.webp', import.meta.url).href;
const kristallCover = new URL('../assets/event-art/kristall-roots.webp', import.meta.url).href;
export function isTemperCycle(title) {
  return typeof title === 'string' && /^["“‘']?To Temper Thyself and Journey Far(?:$|["”’':–— -])/i.test(title.trim());
}
export const calendar = [
  { ...phaseTwo, id: 'zibai', cover: artRoot + '2026/11/10/e2c619b94dd87549d0d47868b71b60ef_6572500111887862760_transformed.png', feedId: 242, characters: wishRoster(10000126, 10000127, 10000121, 10000027), kind: 'banner', tag: 'Character wish', title: 'Zibai',
    subtitle: 'Harmonious Abundance', featured: ['Illuga', 'Aino', 'Ningguang'], tone: 'gold', mark: '✦' },
  { ...phaseTwo, id: 'linnea', cover: artRoot + '2026/11/10/265a5b94d4bb4c579478a2af5074649c_574905966576030019_transformed.png', feedId: 243, characters: wishRoster(10000130, 10000127, 10000121, 10000027), kind: 'banner', tag: 'Character wish', title: 'Linnea',
    subtitle: 'Ya-hoho! Compendium', featured: ['Illuga', 'Aino', 'Ningguang'], tone: 'mint', mark: '✦' },
  { ...phaseTwo, id: 'epitome', cover: artRoot + '2026/11/10/15fb09b86109a9517beb9183e89e1906_4296343326285390127_transformed.png', feedId: 244, weapons: weaponRoster(11519, 15516, 12427, 15427, 11403, 13407, 14409), kind: 'banner', tag: 'Weapon wish', title: 'Epitome Invocation',
    featured: ['Lightbearing Moonshard', 'Golden Frostbound Oath'], tone: 'blue', mark: '◇' },
  { ...phaseTwo, id: 'chronicled', cover: artRoot + '2026/11/10/cd78c33a1e5fc32fec8f2879ed0e582b_8764352741366149233_transformed.png', feedId: 245, weapons: weaponRoster(14519, 15514, 11516, 14516, 12513), characters: wishRoster(10000111, 10000104, 10000103, 10000102, 10000101), kind: 'banner', tag: 'Chronicled Wish', title: 'Names Forged Beneath Blazing Skies',
    featured: ['Varesa', 'Chasca', 'Xilonen', 'Mualani', 'Kinich'], tone: 'rose', mark: '✧' },
  { id: 'frames', cover: artRoot + '2026/11/10/bd067e18ac1d6203eba38a07fc477863_6235007342202945544_transformed.png', feedId: 468, kind: 'event', tag: 'In-game', title: 'Frames of Fierce Splendor', subtitle: 'Photography challenge',
    start: '2026-11-27T10:00', end: '2026-12-07T03:59', source: 'https://www.hoyolab.com/article/47558481', tone: 'mint' },
  { id: 'heated', cover: artRoot + '2024/08/15/84e7290fb24b81ac89b7e1809c4b26ed_1559196153906586455.jpg', feedId: 469, kind: 'event', tag: 'In-game', title: 'Sprinting Stratagems', subtitle: 'Genius Invokation TCG',
    start: '2026-11-21T10:00', end: '2026-12-07T03:59', source: 'https://www.hoyolab.com/article/47493297', tone: 'blue' },
  { id: 'stygian', cover: artRoot + '2025/10/23/40da7ab1ce17afd008e7a10c6ee6e67b_3372052251159312794_transformed.jpg', feedId: 466, kind: 'event', tag: 'In-game', title: 'Stygian Onslaught',
    subtitle: 'Challenge the Disturbance-affected Ley Lines', start: '2026-11-11T10:00', end: '2026-12-15T03:59',
    source: 'https://www.hoyolab.com/article/47375132', tone: 'rose' },
  { id: 'archon', cover: artRoot + '2026/10/22/087457d4e71c622ef4310ac47ceaefbd_37499916569621753_transformed.png', kind: 'event', tag: 'In-game', title: 'Hour of Ruin', subtitle: 'Limited-time Archon Quest rewards',
    end: '2026-12-15T14:59', source: 'https://www.hoyolab.com/article/47284167', tone: 'gold' },
  { id: 'defense', cover: artRoot + '2026/10/22/24d48be1e7998ca6e5f43f6771aedff5_2455336246588177925_transformed.png', feedId: 465, kind: 'event', tag: 'In-game', title: 'The Grand Defense: Defy the Unjust Judgment',
    subtitle: 'Play relief operations and invite a 4★ character', window: 'Available throughout Version 7.2',
    source: 'https://genshin.hoyoverse.com/en/news/detail/167148', tone: 'gold' },
  { id: 'moments', cover: artRoot + '2026/11/26/09f8bbc31a68840a209ce8d30e838cd0_7082059181795738566_transformed.png', kind: 'event', tag: 'Web event', title: 'Moments to Treasure', subtitle: 'Miliastra Wonderland',
    end: '2026-12-08T03:59:59+08:00', source: 'https://www.hoyolab.com/article/47579095', tone: 'mint' },
  { id: 'long-night', cover: artRoot + '2026/11/30/1cfbf849463e6454c765d4a8976774d4_5731592269549850896_transformed.jpg', kind: 'event', tag: 'Web event', title: 'Long Night',
    end: '2026-12-15T23:59+08:00', source: 'https://www.hoyolab.com/article/47654973', tone: 'blue' },
  { id: 'temper-thyself', cover: temperCover, feedTitle: temperTitle, recurring: 'temper-thyself', kind: 'event', tag: 'In-game',
    title: temperTitle, subtitle: 'Recurring training goals and Stella Fortuna rewards',
    start: '2026-11-02T04:00', end: '2027-01-25T03:59',
    source: 'https://www.hoyolab.com/article/47260024', tone: 'gold' },
  { id: 'kristall-roots', cover: kristallCover, feedTitle: 'Where Kristall Roots Run Deep', kind: 'event', tag: 'In-game',
    title: 'Where Kristall Roots Run Deep', subtitle: 'Limited-time exploration rewards in Novokitezhgrad and Wingspan Peak',
    end: '2027-01-26T14:59', source: 'https://www.hoyolab.com/article/47284163', tone: 'blue' },
  { id: 'ley-lines', cover: artRoot + '2022/12/07/d76cdab75f5f952a213e564f6b0a5a51_4833124728348338813.jpg', feedId: 464, kind: 'event', tag: 'In-game', title: 'Ley Line Overflow', subtitle: 'Double Blossom rewards',
    start: '2026-12-07T04:00', end: '2026-12-14T03:59',
    source: 'https://www.hoyolab.com/article/47654970', tone: 'mint' },
];
export function calendarTime(value, server) {
  if (!value) return null;
  if (/(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return Date.parse(value);
  return Date.parse(value + 'Z') - (servers[server] ?? servers.europe).offset * 3600000;
}
function inclusiveEnd(value) {
  // Notices publishing a last minute are inclusive through its last second.
  if (!value) return 0;
  if (/T\d{2}:\d{2}(?:[+-]\d{2}:\d{2})?$/.test(value)) return 60000;
  if (/T\d{2}:\d{2}:59\+/.test(value)) return 1000;
  return 0;
}
export function eventTiming(entry, server, now) {
  const starts = calendarTime(entry.start, server);
  const deadline = calendarTime(entry.end, server);
  const ends = deadline === null ? null : deadline + inclusiveEnd(entry.end);
  // A version-long event without a confirmed cutoff never shows a guessed
  // countdown or stays marked live after the verified phase window.
  const windowEnd = entry.window ? calendarTime(phaseTwo.end, server) + 60000 : null;
  if (ends !== null && now >= ends) return { state: 'ended', target: ends };
  if (starts !== null && now < starts) return { state: 'upcoming', target: starts };
  if (entry.window && now >= windowEnd) return { state: 'check', target: null };
  return { state: 'live', target: ends, deadline };
}
export function timeLeft(target, now) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
}
