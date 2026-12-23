# The Configuration

The Configuration is a mobile-first static investigative archive for Cameron Lindell.

## Run locally

Serve the repository with any static HTTP server. For example:

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080/`.

## Structure

- `index.html` - application entry point
- `css/styles.css` - responsive visual system
- `js/app.js` - navigation and render components
- `data/archive.json` - narrative and archive records
- `assets/` - approved source artwork
- `ASSET-INVENTORY.md` - human-readable asset catalog
- `asset-manifest.json` - machine-readable asset metadata
- `TECHNICAL-SPECIFICATION.md` - implementation specification
- `AGENT-INSTRUCTIONS.md` - coding agent constraints
- `TELEGRAM-RELEASE-PREPARATION.md` - deployment and BotFather preparation
- `scripts/validate-release.py` - release integrity checks

Narrative canon must be supplied separately and must not be inferred from filenames or artwork.

## Release validation

From the repository root:

```powershell
python scripts\validate-release.py
```

The validator checks asset manifest integrity, JSON cross-references, HTML relative references, route definitions, and Telegram integration hooks. It does not deploy or publish the site.

## Version

The initial controlled release is `v0.1.0`.
