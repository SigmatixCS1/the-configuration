# Asset Inventory

## Summary

The current asset library contains one branding image, one character portrait, and one evidence image. All paths are relative to the repository root.

## Inventory

| Asset ID | Path | Category | Format | Dimensions | Size | SHA-256 |
|---|---|---|---|---:|---:|---|
| BRAND-001 | `assets/branding/configuration-cover.png` | Branding / title artwork | PNG | 1254 x 1254 | 2,426,862 bytes | `F6984DF119151BA23C6B22D17E4E46E1B152E1EE8C95B519C2464CBB63836FF6` |
| CHAR-001 | `assets/characters/sebastian-solenne.png` | Character portrait | PNG | 1536 x 1024 | 2,763,706 bytes | `7E38D2FE7EECAA620095BF2F1CF5E4570904D0886A2A909E4F64A463B431C0B0` |
| EV-RM11-E001 | `assets/evidence/rm11-e001-after-the-circle.webp` | Evidence / scene | WebP | 1536 x 1024 | 231,006 bytes | `902566D8C531CB5D7FB08E6DB90C4BDCDB7AE144B15C139CA675E0FE2BA3CC12` |

## Intended usage

- `BRAND-001`: primary title-screen artwork and social/cover preview.
- `CHAR-001`: Sebastian Solenne linked subject profile and character references.
- `EV-RM11-E001`: first evidence item for Room 11, retaining the supplied `RM11-E001` identifier.

## Asset rules

1. Use original files for source fidelity; do not overwrite or resize originals during implementation.
2. Generate derivatives only for a demonstrated need, and keep derivative names explicitly tied to their asset ID and purpose.
3. Record every added image in `asset-manifest.json` and this inventory.
4. Use stable, semantic IDs rather than filenames for application records.
5. Preserve evidence provenance: the original evidence file must remain unchanged.
