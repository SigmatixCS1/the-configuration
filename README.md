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

## Animated artwork

The header's Motion control enables or disables living artwork and stores the choice on the device. Before a choice is saved, the device's reduced-motion setting determines the default. Videos load only when visible and pause off-screen or in the background; the original artwork remains available when playback is disabled or fails.

The application uses silent, optimized MP4 derivatives. The supplied audio-bearing video masters are intentionally excluded from Git and must not be published; see `ASSET-INVENTORY.md`. Optional animation paths live in `data/archive.json`.

Maddox and Kaiden's animations appear on both their character and linked human anomaly dossier pages. Roman and Steven's appear on their existing human anomaly dossier pages. Directory thumbnails remain static.

## Release validation

From the repository root:

```powershell
python scripts\validate-release.py
node --test scripts\test-dossiers.js
```

The validator checks asset manifest integrity, JSON cross-references, HTML relative references, route definitions, and Telegram integration hooks. The Node.js tests check dossier profile and notes rendering. Neither command deploys or publishes the site.

## Version

The initial controlled release is `v0.1.0`.
