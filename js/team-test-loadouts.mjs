// Exact ranked test rows, keyed by source tab ID and kept in the same slot order as team-tier-data.mjs.
// A missing field is not evidence that the character was C0 or that a weapon was R1.
// An unqualified R1 is displayed with the character's signature weapon; named weapons take precedence.
export const weapons = {
  "Haran": [
    "Haran Geppaku Futsu",
    "Sword_Amenoma"
  ],
  "Tales": [
    "Thrilling Tales of Dragon Slayers",
    "Catalyst_Pulpfic"
  ],
  "Tulaytullah": [
    "Tulaytullah’s Remembrance",
    "Catalyst_Alaya"
  ],
  "Nightweaver": [
    "Nightweaver’s Looking Glass",
    "Catalyst_MenulisRing"
  ],
  "Aquila": [
    "Aquila Favonia",
    "Sword_Falcon"
  ],
  "FavSword": [
    "Favonius Sword",
    "Sword_Zephyrus"
  ],
  "FavLance": [
    "Favonius Lance",
    "Pole_Zephyrus"
  ],
  "Deathmatch": [
    "Deathmatch",
    "Pole_Gladiator"
  ],
  "SacFragments": [
    "Sacrificial Fragments",
    "Catalyst_Fossil"
  ],
  "SignatureSandrone": [
    "A Teaspoon of Transcendence",
    "Claymore_CrystallineSword"
  ],
  "SignatureVesna": [
    "Beyond the Chrysalis",
    "Sword_Samosvist"
  ],
  "SignatureWriothesley": [
    "Cashflow Supervision",
    "Catalyst_Wheatley"
  ],
  "SignatureZibai": [
    "Lightbearing Moonshard",
    "Sword_SilverwareSaw"
  ],
  "SignatureYumemizukiMizuki": [
    "Sunny Morning Sleep-In",
    "Catalyst_SakuraFan"
  ],
  "SignatureYaeMiko": [
    "Kagura's Verity",
    "Catalyst_Narukami"
  ],
  "SignatureNefer": [
    "Reliquary of Truth",
    "Catalyst_Sistrum"
  ],
  "SignatureSkirk": [
    "Azurelight",
    "Sword_OuterSword"
  ],
  "SignatureIneffa": [
    "Fractured Halo",
    "Pole_Perdix"
  ]
};
export const testLoadouts = {
  "0": [
    {
      "refinement": 1,
      "weapon": "SignatureNefer",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {},
    {},
    {}
  ],
  "348977309": [
    {
      "refinement": 1,
      "weapon": "SignatureVesna",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "weapon": "Haran"
    },
    {
      "constellation": 6
    },
    {
      "weapon": "Tales"
    }
  ],
  "565960845": [
    {
      "constellation": 3,
      "refinement": 1,
      "weapon": "SignatureYumemizukiMizuki",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "weapon": "Haran"
    },
    {
      "constellation": 6
    },
    {
      "constellation": 6
    }
  ],
  "858900333": [
    {
      "constellation": 6,
      "note": "Listed as the signature weapon without an item name. The charged attack was pre-stacked in this test."
    },
    {
      "constellation": 1,
      "refinement": 1,
      "weapon": "SignatureYaeMiko",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "weapon": "Haran"
    },
    {
      "weapon": "Tales"
    }
  ],
  "995870280": [
    {
      "constellation": 1,
      "refinement": 1,
      "weapon": "SignatureWriothesley",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "weapon": "Haran"
    },
    {
      "constellation": 1,
      "note": "The test used a Wanderer weapon to approximate The Widsith; the exact name is not recorded."
    },
    {
      "constellation": 0,
      "weapon": "Tales"
    }
  ],
  "1126729855": [
    {
      "refinement": 1,
      "weapon": "SignatureSandrone",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "constellation": 1,
      "weapon": "Tulaytullah",
      "note": "Equipped in the test to approximate average damage with The Widsith."
    },
    {
      "constellation": 6
    },
    {}
  ],
  "1425495081": [
    {
      "refinement": 1,
      "weapon": "SignatureSkirk",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "weapon": "FavSword"
    },
    {
      "weapon": "FavLance"
    },
    {
      "weapon": "Tales"
    }
  ],
  "1472047247": [
    {
      "refinement": 1,
      "weapon": "SignatureZibai",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {
      "constellation": 6
    },
    {},
    {}
  ],
  "1512323192": [
    {
      "weapon": "Deathmatch",
      "note": "The sheet marks this setup R0 (no signature weapon); Deathmatch’s refinement was not listed."
    },
    {
      "refinement": 1,
      "weapon": "SignatureIneffa",
      "note": "The test sheet lists R1 without a weapon name. This icon shows the character’s signature weapon."
    },
    {},
    {
      "weapon": "SacFragments"
    }
  ],
  "2106535339": [
    {
      "constellation": 1,
      "weapon": "Nightweaver",
      "refinement": 1,
      "note": "Identified in the sheet as Lauma’s R1 weapon, used as a substitute for an average Widsith proc."
    },
    {
      "constellation": 1,
      "weapon": "Tulaytullah",
      "note": "Equipped in the test to approximate average damage with The Widsith."
    },
    {
      "constellation": 2,
      "weapon": "Aquila"
    },
    {}
  ]
};
