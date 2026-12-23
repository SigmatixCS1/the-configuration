# Agent Instructions

## Role

These instructions apply to coding agents implementing The Configuration.

## Source of truth

- Narrative direction and approvals come from the creative director.
- `ASSET-INVENTORY.md` defines the asset catalog.
- `asset-manifest.json` defines machine-readable asset metadata.
- `TECHNICAL-SPECIFICATION.md` defines implementation constraints and phases.
- No existing file may be changed merely to match a presumed implementation plan.

## Implementation principles

1. Make precise, complete changes.
2. Reuse existing assets and patterns.
3. Do not invent unresolved narrative facts.
4. Keep data records, assets, and UI presentation separated.
5. Use stable IDs and avoid deriving IDs from display text.
6. Preserve all original asset files.
7. Do not add external dependencies without a demonstrated need.
8. Validate at the smallest useful level after each change.

## Before editing

- Inspect the relevant files and the full inventory.
- Identify every behavior surface affected by the change.
- Use existing naming conventions; do not introduce parallel conventions.
- If a requirement is ambiguous and has more than one plausible implementation, ask for a decision before proceeding.

## File rules

- Prefer relative paths in application code and documentation.
- Store source images in `assets/`.
- Store structured records in `data/`.
- Store reusable styles in `css/`.
- Store application behavior in `js/`.
- Do not store secrets, bot tokens, or deployment credentials in repository files.

## Accessibility

- Use semantic landmarks and labels.
- All interactive controls must support keyboard use.
- Do not communicate status through color alone.
- Use descriptive alternative text for meaningful images.
- Decorative artwork should use empty alternative text.

## Review checklist

- Asset manifests match actual files.
- JSON validates and reference IDs exist.
- Mobile and desktop layouts remain usable.
- Evidence routes are reproducible.
- No unrelated files or generated caches are added.
- Back navigation, focus, and browser history remain coherent.
