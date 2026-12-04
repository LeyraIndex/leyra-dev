// Top measured setup per carry in Jello Impact’s 7.2 training-dummy sheet.
// Source sheet tab IDs point to the exact team and test details, not a standardized C0R0 ladder.
export const patch = { version: '7.2', reviewed: 'Dec 3, 2026' };
export const benchmarkSource = 'https://docs.google.com/spreadsheets/d/1N7SLT2q8tzZYH_94WxlWZDD5CqIjqlhThpm6IkUuA8I/edit';
export default [
  {
    "title": "Sandrone Stellar-Conduct",
    "reaction": "Stellar-Conduct",
    "dps": 252,
    "members": [
      "Sandrone",
      "Yae Miko",
      "Alyosha",
      "Odette"
    ],
    "note": "Sandrone R1 · Yae Miko C1 · Alyosha C6",
    "gid": "1126729855",
    "alternatives": [
      {
        "replaces": "Alyosha",
        "character": "Escoffier",
        "note": "Adds team healing. The benchmark above is for Alyosha."
      }
    ]
  },
  {
    "title": "Vesna Stellar-Swirl",
    "reaction": "Stellar-Swirl",
    "dps": 251,
    "members": [
      "Vesna",
      "Odette",
      "Cryo Traveler",
      "Vodyanitsa"
    ],
    "note": "Vesna R1 · Cryo Traveler C6",
    "gid": "348977309",
    "alternatives": [
      {
        "replaces": "Cryo Traveler",
        "character": "Faruzan",
        "note": "Faruzan supports Vesna’s Anemo damage; the sheet tests this setup separately."
      }
    ]
  },
  {
    "title": "Wriothesley Stellar-Conduct",
    "reaction": "Stellar-Conduct",
    "dps": 234,
    "members": [
      "Wriothesley",
      "Odette",
      "Yae Miko",
      "Mitya"
    ],
    "note": "Wriothesley C1R1 · Yae Miko C1 · Mitya C0",
    "gid": "995870280",
    "alternatives": [
      {
        "replaces": "Mitya",
        "character": "Sucrose",
        "note": "An Anemo buffer option, with a different damage profile."
      }
    ]
  },
  {
    "title": "Zibai Lunar-Crystallize",
    "reaction": "Lunar-Crystallize",
    "dps": 207,
    "members": [
      "Zibai",
      "Illuga",
      "Columbina",
      "Linnea"
    ],
    "note": "Zibai R1 · Illuga C6",
    "gid": "1472047247",
    "alternatives": [
      {
        "replaces": "Linnea",
        "character": "Zhongli",
        "note": "Trades Linnea’s healing and offensive contribution for a strong shield."
      }
    ]
  },
  {
    "title": "Mizuki Stellar-Swirl",
    "reaction": "Stellar-Swirl",
    "dps": 205,
    "members": [
      "Yumemizuki Mizuki",
      "Odette",
      "Cryo Traveler",
      "Faruzan"
    ],
    "note": "Mizuki C3R1 · Cryo Traveler C6 · Faruzan C6",
    "gid": "565960845",
    "alternatives": [
      {
        "replaces": "Faruzan",
        "character": "Vodyanitsa",
        "note": "An alternative tested with a different Traveler build."
      }
    ]
  },
  {
    "title": "Mitya Stellar-Conduct",
    "reaction": "Stellar-Conduct",
    "dps": 203,
    "members": [
      "Mitya",
      "Yae Miko",
      "Valeriy",
      "Odette"
    ],
    "note": "Mitya C1R0 · Yae Miko C1 · Valeriy C2",
    "gid": "2106535339",
    "alternatives": [
      {
        "replaces": "Yae Miko",
        "character": "Alyosha",
        "note": "Keeps off-field Electro application. Expect a damage trade-off."
      }
    ]
  },
  {
    "title": "Cryo Traveler Stellar-Conduct",
    "reaction": "Stellar-Conduct",
    "dps": 194,
    "members": [
      "Cryo Traveler",
      "Yae Miko",
      "Odette",
      "Vodyanitsa"
    ],
    "note": "Cryo Traveler C6 · Yae Miko C1R1 · Charged Attack pre-stacked",
    "gid": "858900333",
    "alternatives": [
      {
        "replaces": "Vodyanitsa",
        "character": "Escoffier",
        "note": "Adds team healing in a separately tested lineup."
      }
    ]
  },
  {
    "title": "Nefer Lunar-Bloom",
    "reaction": "Lunar-Bloom",
    "dps": 191,
    "members": [
      "Nefer",
      "Lauma",
      "Columbina",
      "Sucrose"
    ],
    "note": "Nefer R1",
    "gid": "0",
    "alternatives": [
      {
        "replaces": "Sucrose",
        "character": "Nahida",
        "note": "A Dendro support option; its separately tested lineup reached 184k."
      },
      {
        "replaces": "Sucrose",
        "character": "Shinobu",
        "note": "Adds healing if you need more sustain."
      }
    ]
  },
  {
    "title": "Skirk Freeze",
    "reaction": "Freeze",
    "dps": 187,
    "members": [
      "Skirk",
      "Furina",
      "Escoffier",
      "Vodyanitsa"
    ],
    "note": "Skirk R1",
    "gid": "1425495081",
    "alternatives": [
      {
        "replaces": "Vodyanitsa",
        "character": "Shenhe",
        "note": "Buffs Cryo damage in a separately tested lineup."
      }
    ]
  },
  {
    "title": "Flins Lunar-Charged",
    "reaction": "Lunar-Charged",
    "dps": 182,
    "members": [
      "Flins",
      "Ineffa",
      "Columbina",
      "Sucrose"
    ],
    "note": "Flins R0 (Deathmatch) · Ineffa R1",
    "gid": "1512323192",
    "alternatives": [
      {
        "replaces": "Columbina",
        "character": "Aino",
        "constellation": 6,
        "note": "A Hydro option for Lunar-Charged. The listed DPS is for the Columbina team."
      },
      {
        "replaces": "Sucrose",
        "character": "Xilonen",
        "note": "A support alternative tested with a different weapon setup."
      }
    ]
  }
];
