# Leyra Dev

Temporary frontend-only layout copy of Leyra. Production remains at [Leyra](https://leyraindex.vercel.app/). No private Git history, database, backend files, or credentials are included. Discord sign-in uses Leyra's existing account service; the preview permits reads but not writes to production data. Its OAuth return URL is https://leyraindex.github.io/leyra-dev/.

When moving approved layout changes back to the production repository, apply the frontend design diff only. Do not copy the Pages base path, noindex rules, external asset substitutions, or preview-only auth and API rules back to production.

## Material Planner

**Tools → Material Planner** covers character levels 1–90 and ascension stages 0–6. It stores one plan per character and a shared stock list in the current browser. My Collection supplies the starting level for a new plan when available. Choose the stage explicitly at an ascension cap. EXP is measured from the beginning of the starting level. The Mora total includes ascension and EXP conversion before EXP-item overflow.

The static planner catalogue projects character IDs and ascension costs from Genshin-DB 5.2.15 (game version 7.2), the same public source as Leyra’s game catalogue. Traveler variant IDs come from Enka. The level-to-level EXP curve is sourced from the numeric AvatarLevel data. Updating the static catalogue requires a source refresh. The planner loads this data from the test site itself.

### Verify locally

- Run `node --test tests/material-planner.test.mjs`.
- From the parent of a checkout named `leyra-dev`, run `python3 -m http.server 3000` and open [Tools locally](http://localhost:3000/leyra-dev/#tools). Choose Amber and plan 1 → 90. Expect 8,362,650 EXP, 2,092,530 Mora before item overflow, and 168 Small Lamp Grass. Enter 120 Small Lamp Grass and expect 48 missing.
- Set Amber to level 40 and target level 40, stage 2. At current stage 1 expect the 40,000 Mora ascension and zero EXP. At current stage 2 expect zero costs. Both stage fields should ask for a choice at level 40.
- Save level 40 for Amber in My Collection before making a new Amber plan. Verify that Tools suggests level 40, lets you edit it, and asks for the stage. Reload Tools and check that the plan and stock return.
- To check incomplete data, temporarily remove Amber’s stage 2 from the local planner catalogue, then plan an ascension that crosses it. EXP should still be exact and missing costs should appear as unknown or as known minimums. Check the mobile menu and narrow layout. On desktop, Tools should use the Tier List content width.

### Regenerate the catalogue

Run `node scripts/prepare-material-planner.mjs <directory-with-genshin-db-installed> <avatars.json> <AvatarLevelExcelConfigData.json> assets/data/material-planner.json`. The current snapshot uses [Genshin-DB 5.2.15](https://www.npmjs.com/package/genshin-db/v/5.2.15), [Enka avatar metadata](https://github.com/EnkaNetwork/API-docs/blob/a688237beea2c3ebb7ffbe1462016709d32dee96/store/gi/avatars.json), and [AvatarLevel EXP](https://github.com/DimbreathBot/AnimeGameData/blob/433284d22ef1a704e9d49ae22fb96cf7a245828e/ExcelBinOutput/AvatarLevelExcelConfigData.json).

Planner talent costs use the same pinned Genshin-DB package as the ascension catalogue. Regenerate the separate asset with:
`node scripts/prepare-planner-talents.mjs <package-directory> assets/data/material-planner.json assets/data/material-planner-talents.json`.
Generic Traveler entries do not guess an element; select an elemental variant to calculate its talent costs.

## Wish Counter

Open **Tools → Wish Counter** on the GitHub preview. Import a Leyra Wish Counter v1 backup or [UIGF v4.0–4.2](https://uigf.org/en/standards/uigf.html) JSON containing Genshin (`hk4e`) records. Review how many wishes will be added for each UID before applying the import. Reimports retain older wishes and deduplicate by UID plus the original decimal Wish ID. Export a Leyra JSON backup to move all accounts to another browser.

Character Event banners 301 and 400 share one counter. Weapon Event, Standard, Chronicled and Beginner each have their own. Pity counts the wishes after the banner’s last recorded 5★ through the newest imported wish. It displays **Unknown** if that interval is missing a confirmed continuous range or a known rarity. UIGF files do not establish completeness on their own. In the import preview, only confirm continuity for a banner when you can establish that the file has every wish between its first and last record for that banner. A Leyra export preserves the previously confirmed ranges.

### Windows wish-history link

Open for validation. A successful export from a user-supplied link has yet to be verified on Windows with the current game client. The preview accepts JSON files and does not ask users to paste a wish-history URL. No link helper is distributed.

### Test locally

Run `node --test tests/wish-counter.test.mjs`. Serve the parent folder of a checkout named `leyra-dev` with `python3 -m http.server 3000` and open [Wish Counter locally](http://localhost:3000/leyra-dev/#tools/wish-counter). Try [the synthetic JSON fixture](docs/wish-counter/sample-wishes.json), reopen it to check the duplicate counts, switch between the two UIDs, and export a backup. Check that the dashboard fits a phone viewport and remains visible after reload.
