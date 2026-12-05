# Export for Paimon.moe

Leyra's normal JSON backup is the complete copy of all stored UIDs. It retains original Wish IDs and Leyra's continuity information.

The Paimon.moe export runs locally in the browser. Choose which UIDs to export, then preview included and omitted records. Unknown item keys, mismatched rarity, unsupported servers and dates outside the supported Paimon.moe banner windows are reported, not silently mapped to a different item. Its compatibility metadata is pinned and may need updates when new banners or items release.

Paimon.moe's Settings importer replaces local data. To retain an existing setup, first download its current Settings backup and select that file in Leyra's Export dialog. Leyra preserves the backup keys and appends the chosen UIDs as new, separate accounts. It does not merge or replace existing wishes and it never writes to the original backup. For a fresh Paimon.moe setup, choose the standalone file option. Import the generated file via Paimon.moe → Settings → Export & Import Data → Import Data. Keep both original backups.

This format does not preserve original Wish IDs or prove continuous pity history. Counters only reflect the exported rows. No game files, logins, or network connections are used for conversion.

Compatibility metadata source: [MadeBaruna/paimon-moe](https://github.com/MadeBaruna/paimon-moe/tree/f6b24bb174ddf1ae3a2db0539b4daf992beec529), MIT; see [license](paimon-moe-LICENSE.txt). Leyra is not affiliated with Paimon.moe.
