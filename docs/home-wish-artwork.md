# Homepage Event Wish artwork

The optional large character cutouts are original Genshin Impact character-site assets, served locally as size-optimized WebP. Artwork belongs to HoYoverse / COGNOSPHERE. The calendar decides whether a character appears; unlisted characters or unreadable local art fall back to the calendar portrait.

- `assets/home/zibai-artwork.webp`: [Zibai (official PNG)](https://fastcdn.hoyoverse.com/content-v2/hk4e/162095/4de8b39b400286763190d077773a9290_7963056347587967033.png)
- `assets/home/linnea-artwork.webp`: [Linnea (official character profile)](https://genshin.hoyoverse.com/en/character/snezhnaya?char=10), [official PNG](https://fastcdn.hoyoverse.com/content-v2/hk4e/163297/b67c74b1a8ae2d3b32c9e88db45dda51_3548519917584792884.png)

Add only artwork used by Leyra. Save it as `assets/home/<character-slug>-artwork.webp` (lowercase, hyphenated), add the character's in-game ID and slug to `localArt` in `js/home-wishes.mjs`, and list the official source above. Characters without a registered artwork use the standard calendar portrait.
