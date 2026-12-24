# Technical Specification

## Product shape

The application is an investigative narrative interface built as a static, responsive web experience. The initial release should require no server or database; content is loaded from local JSON and assets.

## Proposed structure

```text
/
├── index.html
├── assets/
├── data/
├── css/
├── js/
├── asset-manifest.json
├── ASSET-INVENTORY.md
├── TECHNICAL-SPECIFICATION.md
└── AGENT-INSTRUCTIONS.md
```

## Phase implementation

### Phase 1 — Foundation

- Maintain canonical asset and content identifiers.
- Define the subject, evidence, and incident data models.
- Establish the visual and interaction conventions for later phases.

### Phase 2 — Investigative data

- Create JSON records for approved characters and organizations without adding unestablished incidents.
- Use stable identifiers and explicit relationships.
- Keep narrative copy separate from presentation code.

### Phase 3 — Application interface

- Implement a title screen, dashboard, evidence viewer, and linked subject profiles.
- Evidence detail pages or views must link to the subject and incident records that they reference.

### Phase 4 — Integration

- Provide a responsive layout for narrow and wide screens.
- Support Telegram deep navigation with stable routes and direct evidence links.
- Preserve browser back/forward behavior where applicable.

### Phase 5 — Deployment

- Publish the static application through GitHub Pages.
- Configure Telegram navigation and BotFather values only after a public URL is available.
- Run live navigation and evidence-link checks.

## Data conventions

Every record should use a stable, uppercase, human-readable ID. Cross-record references should use IDs rather than filenames or display names.

Recommended minimum schemas:

```json
{
  "id": "SUBJECT-...",
  "name": "...",
  "kind": "person|organization|incident",
  "summary": "...",
  "profile": "...",
  "evidenceIds": [],
  "relatedIds": []
}
```

```json
{
  "id": "EV-...",
  "title": "...",
  "kind": "...",
  "asset": "assets/evidence/file",
  "summary": "...",
  "subjectIds": [],
  "incidentIds": [],
  "capturedAt": null
}
```

## URL behavior

Use hash routes or query parameters during the initial static deployment if they avoid server routing requirements. Each evidence item should have a reproducible route, for example `#/evidence/RM11-E001`.

## Front-end constraints

- Use semantic HTML.
- Keep JavaScript framework-free unless the project gains a requirement that justifies a framework.
- Use local assets and local JSON before introducing external services.
- Support keyboard navigation and visible focus states.
- Avoid hiding essential evidence behind hover-only interactions.
- Preserve readable contrast in dark and neon visual treatments.
- Test at narrow mobile widths and common desktop widths.

### Living artwork

Optional animation paths in archive data enhance the home cover, case banner, case detail artwork, and selected character or human anomaly dossiers. Directory thumbnails stay static. The renderer retains the original image as accessible fallback and uses silent H.264 MP4 derivatives. Motion is controlled by a locally stored preference, defaulting to the device's reduced-motion setting. Videos load when visible, pause outside the viewport or when the document is hidden, and release their source when navigating away. Animation masters containing audio remain local and are excluded from Git.

A human anomaly dossier without its own animation may use its linked subject's animation only when both records reference the same portrait. An anomaly's own animation takes precedence.

## Validation

Before Phase 1 is considered complete:

- Every asset listed in `asset-manifest.json` must exist.
- Every inventory SHA-256 hash must match the source file.
- Markdown links and relative paths must resolve.
- No placeholder route should be presented as live functionality.

## Phase 2 implementation status

The Phase 2 static application foundation currently provides:

- Hash-based routes for all established archive sections, including Timeline, Character Dossiers, Organizations, Case Files, Connections, Anomalies, and Location Archive.
- A mobile-first bottom navigation and desktop top navigation.
- Local JSON records for the named subjects, organization, incident, and one approved evidence item.
- Direct dossier and evidence routes.
- Telegram Mini App initialization through `window.Telegram.WebApp` when available.
- Graceful text and image fallbacks for unresolved or missing data.

Unapproved narrative details must remain unpopulated. Supplied Phase 4 character and organization content is stored only in `data/archive.json`.

## Phase 4 — Dossier presentation and organization records

- Character and organization records share the same dossier listing and detail renderer.
- Dossiers support classification, role, founder, location, member count, status, and related references where supplied.
- Narrative descriptions and personal notes remain in `data/archive.json`; notes use a native expandable disclosure and unresolved related references are not links.
- Detail artwork preserves source proportions; compact dossier thumbnails use a contained landscape frame.
- The default archive palette is phosphor green, terminal green, archive black, magenta, and cyan. Notes, metadata, and headings define JetBrains Mono, IBM Plex Mono, and Share Tech Mono font stacks with local monospace fallbacks.
- Telegram theme and viewport integration, native BackButton history, hash routes, and standalone browser support remain in place.

## Phase 4.1 — Record classifications and navigation

- Character Dossiers include person and collective records; organization records are listed separately.
- Maddox Bentley and Kaiden Mateo are person records with reciprocal dossier links. Pending case references remain non-navigation labels until approved records are supplied.

## Phase 5.1 — Alderbridge locations

- Location records use stable `LOCATION-*` IDs and direct `#/location/<id>` routes.
- Locations share the dossier layout with location-specific classification, district/access, description, frequented-for, and related-location sections.
- The location taxonomy is stored in `locationCategories` and can be expanded without duplicating records.
- The Hex Collective retains `collective` as a record kind and may retain `Independent collective` as its organization metadata.
- Organizations are available from the homepage, bottom/top navigation, and `#/organizations`.
- Radiant Path remains a single organization record with its existing ID and direct `#/dossier/ORG-RADIANT-PATH` route.
- The Alderline Incident subject record is removed; legitimate Alderline transportation and location records are separate and must not be inferred or removed.

## Phase 5.2 — Alderbridge atlas expansion

- Ten public Alderbridge location dossiers extend the existing `locations` collection without replacing Phase 5.1 records.
- Two public labeled maps are stored in a separate `atlas` collection with direct `#/atlas/<id>` routes.
- Atlas detail views preserve the complete 1536 x 1024 artwork with contained image rendering and no invented hotspots or trip-planning behavior.

## Phase 6 — Investigative case archive

- Case Files extend the existing evidence section without replacing image evidence.
- Investigative cases use stable `CONFIG-CASE-*` IDs and direct `#/case/<id>` routes.
- Existing `EV-RM11-E001` evidence remains authoritative and linked from CONFIG-CASE-001.
- Case detail copy is rendered as searchable HTML, with verified and unresolved assessments visually distinguished only within the Case Files scope.

## Phase 7 — Anomaly registry

- The Anomalies section separates human and incident records while preserving the existing navigation route.
- Human anomalies provide individually scoped accent colors and canonical subject links where an archive dossier exists.
- The Alderbridge Café Incident renders five thematic PNG reconstructions and explicitly distinguishes them from recorded evidence.
- The St. Orison Incident remains text-only and has no broken image placeholder.
- Anomaly detail routes use `#/anomaly/<id>` and reciprocal links only to registered subjects, locations, cases and anomalies.
- Public descriptions, visual descriptions, activity tags and map labels come from the approved Phase 5.2 dossier; author-only themes and private continuity remain outside the public application.

## Phase 3 release-preparation status

GitHub Pages hosts the static application at `https://sigmatixcs1.github.io/the-configuration/` from the dedicated `SigmatixCS1/the-configuration` repository's `main` branch. Phase 4 changes remain local until the creator approves pushing and publishing them.

The implementation supports:

- Telegram theme parameter and viewport updates.
- Telegram native BackButton visibility and route navigation.
- Standalone browser behavior without Telegram APIs.
- Hash-based direct routes compatible with static hosting.
- Repository-relative asset paths.

BotFather configuration and live Telegram testing remain blocked on an approved HTTPS deployment URL and bot target.
