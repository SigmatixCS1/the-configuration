# Asset Inventory

## Summary

The current asset library contains one branding image, six character portraits, two organization images, five location images, and one evidence image. All paths are relative to the repository root.

## Inventory

| Asset ID | Path | Category | Format | Dimensions | Size | SHA-256 |
|---|---|---|---|---:|---:|---|
| BRAND-001 | `assets/branding/configuration-cover.png` | Branding / title artwork | PNG | 1254 x 1254 | 2,426,862 bytes | `F6984DF119151BA23C6B22D17E4E46E1B152E1EE8C95B519C2464CBB63836FF6` |
| CHAR-001 | `assets/characters/sebastian-solenne.png` | Character portrait | PNG | 1536 x 1024 | 2,763,706 bytes | `7E38D2FE7EECAA620095BF2F1CF5E4570904D0886A2A909E4F64A463B431C0B0` |
| CHAR-002 | `assets/characters/cameron-lindell.png` | Character portrait | PNG | 1536 x 1024 | 2,736,050 bytes | `C53381471A0B1272ABF1C7745E9071B55C4D9EE3D330EFF038135A8ABADCFDA3` |
| CHAR-003 | `assets/characters/quentin-monroe.png` | Character portrait | PNG | 1536 x 1024 | 2,830,302 bytes | `6C6C2FC128B0ED6F107B88018645139D6173EA150978D0049A71AB3D173406F3` |
| CHAR-004 | `assets/characters/moth.png` | Character portrait | PNG | 1536 x 1024 | 2,999,629 bytes | `F71090C9C4BE35B82340CB4C57D28ECAE85DCD43D4C35713767C6FA8044DB57E` |
| CHAR-005 | `assets/characters/maddox-bentley.png` | Character portrait | PNG | 1536 x 1024 | 2,531,746 bytes | `A0A244B938C84FA0CDD26825FEEA76293C588EF15A6F345639D276EF50329634` |
| CHAR-006 | `assets/characters/kaiden-mateo.png` | Character portrait | PNG | 1536 x 1024 | 2,517,020 bytes | `188253800DC7A1C4FF638C996A67E1957119B9408D89235D99D18F6DCEE56B73` |
| ORG-001 | `assets/organizations/radiant-path.png` | Organization artwork | PNG | 1536 x 1024 | 3,341,085 bytes | `3B67BEBD6B6606241485AD5E2222B154FF7656CD06D547E5DCA603DDB05BCDC4` |
| ORG-002 | `assets/organizations/hex-collective.png` | Organization artwork | PNG | 1536 x 1024 | 3,175,220 bytes | `7F9CAFCA36A81EE3E75DDE74749F4C619DF6B2FA0AB78321589DC9067D0D3608` |
| EV-RM11-E001 | `assets/evidence/rm11-e001-after-the-circle.webp` | Evidence / scene | WebP | 1536 x 1024 | 231,006 bytes | `902566D8C531CB5D7FB08E6DB90C4BDCDB7AE144B15C139CA675E0FE2BA3CC12` |
| LOC-001 | `assets/locations/meridian-walk.png` | Location / public promenade | PNG | 1536 x 1024 | 3,497,264 bytes | `8EEB6F864887C0757BFCEB6CC2B43EA32EA7DBFD97A7E650A90883F378AA0B71` |
| LOC-002 | `assets/locations/bridgeway.png` | Location / transportation | PNG | 1536 x 1024 | 3,458,464 bytes | `B5413C0B94ABEC81BB1921119649AD3A81BA9CBDCBC9B4230F6324657F45A326` |
| LOC-003 | `assets/locations/alder-cascade.png` | Location / civic landmark | PNG | 1536 x 1024 | 3,466,364 bytes | `707D8DAD95948520845F3CEB1B7E8181702FE588B59E214591A3AD695BA2DD0B` |
| LOC-004 | `assets/locations/alderline.png` | Location / transportation | PNG | 1536 x 1024 | 3,081,251 bytes | `C76CB94812357FDA8204FCD8B4546019BED07CB46131E14E61EDF19ED5EFE2F9` |
| LOC-005 | `assets/locations/alderbridge-bus-network.png` | Location / transportation | PNG | 1536 x 1024 | 3,309,765 bytes | `5E30E404974B018BF3A905D4B3266CF80AE1BD8E65662911DAA1A82F48A9672E` |

## Intended usage

- `BRAND-001`: primary title-screen artwork and social/cover preview.
- `CHAR-001`: Sebastian Solenne linked subject profile and character references.
- `CHAR-002`: Cameron Lindell dossier portrait.
- `CHAR-003`: Quentin Monroe dossier portrait.
- `CHAR-004`: Moth dossier portrait.
- `CHAR-005`: Maddox Bentley dossier portrait.
- `CHAR-006`: Kaiden Mateo dossier portrait.
- `ORG-001`: Radiant Path organization dossier artwork.
- `ORG-002`: The Hex Collective organization dossier artwork.
- `EV-RM11-E001`: first evidence item for Room 11, retaining the supplied `RM11-E001` identifier.
- `LOC-001` through `LOC-005`: Meridian Walk, Bridgeway, Alder Cascade, The Alderline, and Alderbridge Bus Network location dossiers.

## Asset rules

1. Use original files for source fidelity; do not overwrite or resize originals during implementation.
2. Generate derivatives only for a demonstrated need, and keep derivative names explicitly tied to their asset ID and purpose.
3. Record every added image in `asset-manifest.json` and this inventory.
4. Use stable, semantic IDs rather than filenames for application records.
5. Preserve evidence provenance: the original evidence file must remain unchanged.
