# Wish Counter file import

Leyra reads a JSON or CSV file you select. It does not access the game, its files, a game cache or a HoYoverse login. No automatic extraction or daily sync is provided.

CSV must be a UTF-8 table of wishes, not a full account-data archive or an .xlsx workbook. Use the template header. Keep UID and original wish ID as text in spreadsheets to avoid changing long IDs. Use one row per pull and preserve the original server-local timestamp (format YYYY-MM-DD HH:mm:ss). Use at least one of item_id or name, and include rank_type (3, 4 or 5) if known. The original wish ID is required for safe deduplication. Never invent IDs to fit the format.

Accepted banner types: 100 Beginner (stored but hidden), 200 Standard, 301 Character Event, 400 Character Event-2 (shared pool), 302 Weapon Event, 500 Chronicled. Files may cover any period and more than one UID. Exporting a Leyra JSON backup still includes all saved wish data.