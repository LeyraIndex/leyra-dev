# Leyra wish backup

The Wish Counter exports one file named `Leyra-wish.json`. It includes a lossless, namespaced Leyra snapshot with every UID, original Wish IDs and coverage, plus the wish keys recognized by the Paimon.moe Settings importer. Leyra restores the embedded snapshot when it matches the original export. Older Leyra-only backups still import.

The Paimon.moe-compatible part may omit wishes with unknown items, unknown banner windows, or unsupported servers. The preview shows what can be read by Paimon.moe; omitted entries remain in the Leyra snapshot. A later Paimon.moe backup with edited wishes is treated as a normal Paimon.moe import, not as the original Leyra export.

The Leyra export dialog only offers the Leyra backup and processes the file locally. If you choose to import it in Paimon.moe, keep a separate copy of your existing Paimon.moe data first: importing there replaces that browser's saved data.

Paimon.moe item and banner compatibility metadata is derived from its [MIT-licensed source](https://github.com/MadeBaruna/paimon-moe/tree/f6b24bb174ddf1ae3a2db0539b4daf992beec529). See [license](./paimon-moe-LICENSE.txt).
