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

### Firebase security review

- The Firebase-generated browser API key is restricted to `https://the-configuration-58bad.web.app/*`, `https://the-configuration-58bad.firebaseapp.com/*`, and the current preview domain `https://the-configuration-58bad--configuration-preview-faqd6lmm.web.app/*`. Read-only API probes reached the service from all three referrers, while a different referrer received HTTP 403. Referrer restrictions are not a substitute for authorization; see [Firebase API key guidance](https://firebase.google.com/docs/projects/api-keys).
- The key's API allowlist decreased from 27 to 25 entries: `cloudconfig.googleapis.com` and `play.googleapis.com` were removed. `generativelanguage.googleapis.com` is not allowed. However, `firebasevertexai.googleapis.com` remains allowed; Firebase AI Logic can provide access to Gemini. Both services were disabled in the project when checked. `sqladmin.googleapis.com` also remains allowed but was disabled. An allowed API is not necessarily enabled or authorized.
- This static application does not call Firebase client APIs. Potential allowlist removal candidates therefore include `datastore.googleapis.com`, `fcmregistrations.googleapis.com`, `firebaseappcheck.googleapis.com`, `firebaseappdistribution.googleapis.com`, `firebaseapphosting.googleapis.com`, `firebaseapptesters.googleapis.com`, `firebasedatabase.googleapis.com`, `firebasedataconnect.googleapis.com`, `firebasehosting.googleapis.com`, `firebaseinappmessaging.googleapis.com`, `firebaseinstallations.googleapis.com`, `firebaseml.googleapis.com`, `firebaseremoteconfig.googleapis.com`, `firebaseremoteconfigrealtime.googleapis.com`, `firebaserules.googleapis.com`, `firebasestorage.googleapis.com`, `firebasevertexai.googleapis.com`, `firestore.googleapis.com`, `fpnv.googleapis.com`, `identitytoolkit.googleapis.com`, `mlkit.googleapis.com`, `securetoken.googleapis.com`, and `sqladmin.googleapis.com`. Review `firebase.googleapis.com` and `logging.googleapis.com` carefully as well; do not remove shared dependencies blindly.
- No Firebase apps were registered when checked, but unregistered or external clients could still use the key. Before changing its allowlist, review project owners, client configurations and available per-key usage metrics or logs, then test and obtain creator approval. API-key restrictions are not IAM permissions.
- Billing was disabled when checked. All 51 files in the rebuilt production publish directory matched the validated preview by size and SHA-256. The Hosting-generated initialization endpoint also exposes a Firebase browser key, which identifies the project and is not itself an IAM credential. Scans and exclusion checks do not prove that all private credentials are absent from every public resource.

### Compatibility review

The creator reported successful browser testing of the Firebase preview on a desktop computer, laptop and Android smartphone. Testing on iOS browsers and in native Telegram clients remains outstanding; simulated Telegram checks do not replace physical-device testing.

## GitHub Pages publication scope

The proposed Pages workflow reuses `scripts/prepare-firebase-hosting.py` to build `.firebase-hosting/` from four application files and the 47 manifest-approved, hash-verified assets: 39 PNG images, one WebP image and seven silent optimized MP4 videos. It removes the preparer's internal marker in the temporary Actions workspace before uploading the directory. It does not publish documentation, scripts, configuration, the manifest or audio-bearing video masters. Relative asset paths and hash routes work under the repository subpath; the workflow does not modify Firebase Hosting.

The previous Pages workflow published the repository root, exposing tracked documentation, scripts, the asset manifest and `VERSION`. Existing deployments retain that exposure until the updated workflow completes. The repository is public, so removing these files from Pages does not make them or Git history private. Never commit secrets; review any sensitive information already published separately.

During the Firebase production browser test, some requests initially reported `ERR_CACHE_WRITE_FAILURE`. Direct HTTP checks succeeded, retesting with the browser cache disabled passed, and a later pass with caching enabled did not reproduce the errors. The evidence points to a transient browser or test-environment cache issue, but its exact cause is unconfirmed. Standalone Telegram SDK compatibility warnings were also observed; native Telegram and iOS device testing remain outstanding.

After creator approval, review and commit the Pages changes, fetch `origin`, and check for divergence before synchronizing. Push the complete reviewed branch to `main` once; pushing triggers the Pages workflow. Monitor the workflow and verify the live routes and excluded paths. A push does not deploy Firebase, but it does expose committed content through the public repository.

## Version

The initial controlled release is `v0.1.0`.
