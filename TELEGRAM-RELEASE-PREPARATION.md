# Telegram Release Preparation

## Hosting decision

Continue using GitHub Pages for the controlled release. The application is a static site with local JSON and assets, so it does not require an application server. GitHub Pages provides HTTPS, which is mandatory for Telegram Mini Apps.

Current deployment:

- Repository: `https://github.com/SigmatixCS1/the-configuration`
- Deployment branch: `main`
- HTTPS URL: `https://sigmatixcs1.github.io/the-configuration/`

Do not push or publish the Phase 4 changes until the creator approves them. Do not change the existing Pages configuration, custom domain, or BotFather settings as part of this work.

## Relative paths and direct routes

The application uses repository-relative paths for HTML, CSS, JavaScript, JSON, and images. Hash routes do not require server-side rewrite rules:

- `#/timeline`
- `#/dossiers`
- `#/dossier/<subject-id>`
- `#/dossier/ORG-CONGREGATION-OF-THE-UNVEILED`
- `#/cases`
- `#/case/<case-id>`
- `#/anomalies`
- `#/anomaly/<anomaly-id>`
- `#/atlas/<atlas-id>`
- `#/evidence/<evidence-id>`
- `#/connections`
- `#/anomalies`
- `#/locations`

For the approved evidence route:

`https://<approved-deployment-url>/#/evidence/EV-RM11-E001`

For the approved Sebastian dossier route:

`https://<approved-deployment-url>/#/dossier/SUBJECT-SEBASTIAN-SOLENNE`

For the Radiant Path organization dossier:

`https://<approved-deployment-url>/#/dossier/ORG-RADIANT-PATH`

For The Hex Collective organization dossier:

`https://<approved-deployment-url>/#/dossier/ORG-HEX-COLLECTIVE`

For Maddox Bentley:

`https://<approved-deployment-url>/#/dossier/PERSON-MADDOX-BENTLEY`

For Kaiden Mateo:

`https://<approved-deployment-url>/#/dossier/PERSON-KAIDEN-MATEO`

For the approved investigative cases:

- `https://<approved-deployment-url>/#/case/CONFIG-CASE-001`
- `https://<approved-deployment-url>/#/case/CONFIG-CASE-002`

Location direct routes use the `#/location/<location-id>` form, for example:

`https://<approved-deployment-url>/#/location/LOCATION-MERIDIAN-WALK`

If GitHub Pages uses a repository subpath, keep all relative URLs as shown. Do not add a leading `/` to asset or data paths.

## Telegram WebApp integration

The shell initializes the Telegram WebApp API when `window.Telegram.WebApp` is available. It performs:

- Loads Telegram's official `telegram-web-app.js` bridge before the application bundle.
- `ready()`
- `expand()`
- Telegram theme parameter mapping
- `themeChanged` handling
- `viewportChanged` handling
- `BackButton.show()` and `BackButton.hide()` according to the active route
- Native BackButton navigation back through the in-app route stack
- Standalone browser fallback behavior with no Telegram-specific dependency
- Ignores `tgWebApp*` launch metadata in the hash when choosing an archive route, defaulting to Home if no archive route is present

Telegram should supply theme parameters and the viewport API. The implementation also uses the Telegram theme background and text values only when valid.

The Investigation Timeline is wired and renders its empty state. Its JSON list remains empty until approved chronology entries are supplied.

## BotFather preparation

The following commands and values should be used after the HTTPS URL is approved:

1. Open `@BotFather`.
2. Run `/newbot` or select an existing bot with `/mybots`.
3. Run `/setdomain` and enter only the approved HTTPS domain, for example:
   `https://archive.example`
4. Run `/newapp` for a new Mini App or `/mybots` -> select bot -> Bot Settings -> Menu Button.
5. Set the Menu Button text to a concise label, such as:
   `Open Archive`
6. Set the Web App URL to:
   `https://<approved-deployment-url>/`
7. Optionally set a direct evidence link as a bot deep link only after Telegram testing:
   `https://t.me/<bot_username>?startapp=evidence_EV-RM11-E001`
8. Configure a bot description and short description describing the archive.

Do not enter a bot token into BotFather configuration fields or repository files.

## Bot token security

This static Mini App does not require server-side bot functionality.

If a bot or webhook is later required:

- Store the bot token in a server-side secret manager or provider secret environment.
- Never place the token in HTML, JavaScript, JSON, URL parameters, chat text, screenshots, or source control.
- Restrict the secret to the backend or serverless runtime.
- Use HTTPS webhooks and validate Telegram update signatures or payload authenticity according to the platform.
- Add the secret to `.gitignore` and never commit a `.env` file.
- Rotate the token immediately if exposure is suspected.
- For GitHub Pages deployments, do not use repository Actions secrets as a substitute for server-side token handling; Pages cannot keep a frontend secret secret.

## Mobile Telegram testing checklist

- Open the bot through the Telegram mobile app.
- Confirm HTTPS loads and the Mini App expands.
- Confirm `ready()` removes loading state and the viewport is usable.
- Verify portrait and landscape rotation.
- Verify Telegram theme and light/dark scheme changes.
- Confirm the native BackButton appears on detail and section routes.
- Confirm BackButton returns to the previous in-app route.
- Confirm direct `#/evidence/EV-RM11-E001` opens evidence.
- Confirm direct `#/dossier/SUBJECT-SEBASTIAN-SOLENNE` opens the dossier.
- Confirm direct `#/dossier/ORG-RADIANT-PATH` opens the organization dossier.
- Confirm direct `#/dossier/ORG-HEX-COLLECTIVE` opens The Hex Collective dossier.
- Confirm direct `#/dossier/PERSON-MADDOX-BENTLEY` opens Maddox Bentley's dossier.
- Confirm direct `#/dossier/PERSON-KAIDEN-MATEO` opens Kaiden Mateo's dossier.
- Confirm public `#/location/<location-id>` routes open the approved locations.
- Confirm public `#/atlas/<atlas-id>` routes open only the two labeled atlas references.
- Confirm asset images load.
- Confirm missing portrait fallback renders correctly.
- Confirm safe-area spacing around top and bottom navigation.
- Confirm all seven navigation destinations remain tappable.
- Confirm browser back navigation does not navigate outside the app unexpectedly.
- Confirm no console or network errors.

## Desktop Telegram testing checklist

- Open the bot from Telegram Desktop.
- Confirm the Mini App expands in a usable desktop window.
- Confirm the desktop navigation layout remains visible.
- Confirm theme changes apply to header and background.
- Confirm viewport resizing between compact and wide widths.
- Confirm native BackButton behavior in the Telegram desktop shell.
- Confirm direct evidence and dossier routes open correctly.
- Confirm browser refresh retains hash routes.
- Confirm standalone browser behavior remains usable outside Telegram.

## Release readiness

### Prepared

- Pass: `python scripts/validate-release.py`
- Pass: asset manifest paths, sizes, and SHA-256 values
- Pass: archive JSON and cross-record references
- Pass: HTML relative asset/data references
- Pass: Telegram route and integration hook presence
- Pass: JavaScript syntax
- Pass: standalone hash-route behavior designed for static hosting
- Pass: direct evidence and dossier routes remain server-independent

### Deployment requirements

- An explicitly approved GitHub repository and account/organization.
- A GitHub Pages branch/source configuration.
- A public HTTPS deployment URL or approved custom domain.
- An approved Telegram bot and bot username.
- Creator approval before `/setdomain`, menu button, or Mini App configuration.

### Outstanding issues

- Phase 4 changes have not been pushed; creator approval is required before deployment.
- Approved Phase 4 character and organization content is local and undeployed. No BotFather or Pages configuration change is made until creator approval.
- Timeline, connections, anomalies, and locations remain intentionally empty.
- Telegram mobile and desktop behavior requires final testing inside the Telegram clients.

### Exact next steps

1. Creator reviews the local Phase 4 changes.
2. Wait for explicit approval before pushing to `main`.
3. After approval, allow the existing GitHub Pages workflow to deploy and verify the live dossiers.
4. Perform final mobile and desktop testing inside Telegram; do not change BotFather settings for this release.
