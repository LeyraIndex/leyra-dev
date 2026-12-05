const difficulties = [null, 'Normal', 'Advancing', 'Hard', 'Menacing', 'Fearless', 'Dire'];
const valid = n => Number.isSafeInteger(n) && n > 0;
const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function showcaseEndgame(stats) {
  const { abyss, theater, stygian } = stats ?? {};
  const abyssFloor = valid(abyss?.floor) ? String(abyss.floor) : null;
  const chamber = valid(abyss?.chamber) ? abyss.chamber : null;
  const abyssValue = abyssFloor ? (chamber ? `${abyssFloor}-${chamber}` : `Floor ${abyssFloor}`) : null;
  const theaterValue = valid(theater?.act) ? `Act ${theater.act}` : null;
  const stygianValue = valid(stygian?.difficulty) ? (difficulties[stygian.difficulty] ?? `Tier ${stygian.difficulty}`) : null;
  return [
    { label: 'Abyss', name: 'Spiral Abyss', icon: 'spiral-abyss-emblem.webp', value: abyssValue },
    { label: 'Theater', name: 'Imaginarium Theater', icon: 'imaginarium-theater-emblem.webp', value: theaterValue },
    { label: 'Onslaught', name: 'Stygian Onslaught', icon: 'stygian-onslaught-emblem.webp',
      value: stygianValue, detail: valid(stygian?.seconds) ? clock(stygian.seconds) : null },
  ];
}
