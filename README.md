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
python scripts\test-firebase-hosting.py
```

The validator checks asset manifest integrity, JSON cross-references, HTML relative references, route definitions, and Telegram integration hooks. The tests cover dossier rendering and Firebase publish-file selection. These commands do not deploy or publish the site.

## Firebase Hosting preparation

Firebase Hosting is configured alongside GitHub Pages for project `the-configuration-58bad`. The Firebase predeploy hook rebuilds `.firebase-hosting/` from the four application files and the approved, hash-verified assets in `asset-manifest.json`. Documentation, configuration, source videos and other repository files are not included. The generated directory is Git-ignored; do not put personal files in it.

To run the local Hosting emulator, first prepare the site and then start the emulator:

```powershell
python scripts\prepare-firebase-hosting.py
firebase emulators:start --only hosting --project the-configuration-58bad
```

After creator approval, deploy a temporary preview without modifying Firebase Authentication:

```powershell
firebase hosting:channel:deploy configuration-preview --project the-configuration-58bad --expires 7d --no-authorized-domains
```

After separate production approval, deploy the live site:

```powershell
firebase deploy --only hosting --project the-configuration-58bad
```

Neither command changes GitHub Pages. Preview URLs expire after seven days by default. Firebase Hosting serves this static app without Firebase client SDKs or additional Firebase services; hash routes need no server rewrite.

### Separate remediation: GitHub Pages publication scope

The existing GitHub Pages workflow publishes the repository root, making tracked documentation and development scripts publicly accessible. Review and, with creator approval, change that workflow to publish an isolated, approved application directory instead. Validate asset paths and direct hash routes before releasing any workflow change.

## Version

The initial controlled release is `v0.1.0`.
