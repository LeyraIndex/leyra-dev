// Game catalogue introduction patches; phase breaks ties only where banner launches differ.
// Cryo Traveler uses the release of the Cryo form, not the original Traveler's introduction.
const release = {
  "Yelan": [2, 7, 1],
  "Raiden Shogun": [
    2,
    1,
    1
  ],
  "Furina": [
    4,
    2,
    1
  ],
  "Escoffier": [
    5,
    6,
    1
  ],
  "Hu Tao": [
    1,
    3,
    1
  ],
  "Cryo Traveler": [
    7,
    0,
    1
  ],
  "Cyno": [
    3,
    1,
    1
  ],
  "Neuvillette": [
    4,
    1,
    1
  ],
  "Kamisato Ayaka": [
    2,
    0,
    1
  ],
  "Zibai": [
    6,
    3,
    2
  ],
  "Columbina": [
    6,
    3,
    1
  ],
  "Arlecchino": [
    4,
    6,
    1
  ],
  "Kaedehara Kazuha": [
    1,
    6,
    1
  ],
  "Flins": [
    6,
    0,
    1
  ],
  "Skirk": [
    5,
    7,
    1
  ],
  "Nefer": [
    6,
    1,
    1
  ],
  "Nahida": [
    3,
    2,
    1
  ],
  "Mavuika": [
    5,
    3,
    1
  ],
  "Sandrone": [
    6,
    7,
    1
  ],
  "Mitya": [
    7,
    2,
    1
  ],
  "Vesna": [
    7,
    1,
    1
  ],
  "Wriothesley": [
    4,
    1,
    2
  ],
  "Yumemizuki Mizuki": [
    5,
    4,
    1
  ],
  "Varka": [
    6,
    4,
    1
  ],
  "Klee": [
    1,
    0,
    2
  ],
  "Lohen": [
    6,
    6,
    1
  ],
  "Mualani": [
    5,
    0,
    1
  ],
  "Varesa": [
    5,
    5,
    1
  ],
  "Ineffa": [
    5,
    8,
    1
  ],
  "Durin": [
    6,
    2,
    1
  ],
  "Yae Miko": [
    2,
    5,
    1
  ],
  "Odette": [
    7,
    0,
    1
  ],
  "Linnea": [
    6,
    5,
    1
  ],
  "Venti": [
    1,
    0,
    1
  ],
  "Vodyanitsa": [
    7,
    1,
    1
  ]
};

export function compareRankingRelease(first, second) {
  const a = first[0], b = second[0];
  const order = name => {
    const [major, minor, phase] = Object.hasOwn(release,name) ? release[name] : [0,0,0];
    return 10000 * major + 10 * minor + phase;
  };
  return order(b) - order(a) || a.localeCompare(b, 'en');
}
