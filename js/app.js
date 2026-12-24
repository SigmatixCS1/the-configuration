(() => {
  "use strict";

  const app = document.querySelector("#app");
  const sections = [
    { id: "timeline", label: "Timeline", icon: "timeline" },
    { id: "dossiers", label: "Dossiers", icon: "dossiers" },
    { id: "organizations", label: "Organizations", icon: "organizations" },
    { id: "atlas", label: "Atlas", icon: "atlas" },
    { id: "cases", label: "Case Files", icon: "cases" },
    { id: "connections", label: "Connections", icon: "connections" },
    { id: "anomalies", label: "Anomalies", icon: "anomalies" },
    { id: "locations", label: "Locations", icon: "locations" }
  ];

  let archive = null;
  let loadError = "";
  let activeRoute = "";
  let telegram = null;
  let routeHistory = [];
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const animationPreferenceKey = "configuration.animations";
  let animationPreference = null;
  let artworkObserver = null;

  try {
    const savedPreference = localStorage.getItem(animationPreferenceKey);
    if (savedPreference === "on" || savedPreference === "off") {
      animationPreference = savedPreference === "on";
    }
  } catch (error) {
    console.warn("Animation preference could not be read from local storage.", error);
  }

  function animationsEnabled() {
    return animationPreference === null ? !motionQuery.matches : animationPreference;
  }

  const icons = {
    timeline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h16"/><circle cx="18" cy="12" r="2"/></svg>',
    dossiers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5.5 20c.7-4 2.9-6 6.5-6s5.8 2 6.5 6"/></svg>',
    organizations: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h6M9 14h6M9 18h6"/></svg>',
    atlas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/></svg>',
    cases: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 7h18v12H3zM8 7V4h8v3"/><path d="M3 12h18"/></svg>',
    connections: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 11l10-5M7 13l10 5"/></svg>',
    anomalies: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M12 3l9 16H3z"/><path d="M12 9v4M12 16v.01"/></svg>',
    locations: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/></svg>'
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function routeParts() {
    const hash = window.location.hash.slice(1);
    if (!hash || hash === "/") return ["home"];

    const route = hash
      .replace(/^\/+/, "")
      .replace(/[?&]tgWebApp[A-Za-z0-9_]*=[^&]*/gi, "")
      .replace(/[?&]+$/, "")
      .replace(/^\/+|\/+$/g, "");

    if (!route || /^tgWebApp[A-Za-z0-9_]*=/i.test(route)) return ["home"];
    return route.split("/").map(decodeURIComponent);
  }

  function navigate(route) {
    window.location.hash = route;
  }

  function currentRouteKey(parts = routeParts()) {
    return parts.join("/");
  }

  function syncTelegramBackButton() {
    if (!telegram || !telegram.BackButton) return;

    const isHome = currentRouteKey() === "home";
    if (isHome) {
      telegram.BackButton.hide();
    } else {
      telegram.BackButton.show();
    }
  }

  function syncRouteHistory() {
    const key = currentRouteKey();
    const existingIndex = routeHistory.lastIndexOf(key);

    if (existingIndex >= 0) {
      routeHistory = routeHistory.slice(0, existingIndex + 1);
    } else {
      routeHistory.push(key);
    }

    if (routeHistory.length > 30) {
      routeHistory = routeHistory.slice(-30);
    }
  }

  function applyTelegramTheme() {
    if (!telegram) return;

    const theme = telegram.themeParams || {};
    const validHex = /^#[0-9a-f]{6}$/i;
    const setThemeColor = (name, value, fallback) => {
      if (validHex.test(value || "")) {
        document.documentElement.style.setProperty(name, value);
        return;
      }
      document.documentElement.style.setProperty(name, fallback);
    };

    setThemeColor("--tg-bg-color", theme.bg_color, "#090F0C");
    setThemeColor("--tg-text-color", theme.text_color, "#A1F58D");
    setThemeColor("--tg-button-color", theme.button_color, "#56B8D0");
    setThemeColor("--tg-header-color", theme.header_bg_color, "#090F0C");
    setThemeColor("--tg-muted-color", theme.hint_color, "#8A9B8E");

    document.documentElement.style.setProperty(
      "--tg-viewport-height",
      `${telegram.viewportHeight || window.innerHeight}px`
    );

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme.header_bg_color || "#090F0C");
    }
  }

  function setupTelegram() {
    telegram = window.Telegram && window.Telegram.WebApp;
    if (!telegram) return;

    telegram.ready();
    telegram.expand();
    applyTelegramTheme();

    if (typeof telegram.onEvent === "function") {
      telegram.onEvent("themeChanged", applyTelegramTheme);
      telegram.onEvent("viewportChanged", applyTelegramTheme);
    }

    if (typeof telegram.setHeaderColor === "function") {
      telegram.setHeaderColor("bg_color");
    }
    if (typeof telegram.setBackgroundColor === "function") {
      telegram.setBackgroundColor("bg_color");
    }

    if (telegram.BackButton) {
      telegram.BackButton.onClick(() => {
        if (routeHistory.length > 1) {
          const target = routeHistory[routeHistory.length - 2];
          window.location.hash = target === "home" ? "" : `/${target}`;
        } else {
          window.location.hash = "";
        }
      });
    }
  }

  function shellHtml(content) {
    const navItems = sections.map(section => `
      <button class="nav-button" type="button" data-route="${section.id}" ${activeRoute === section.id ? 'aria-current="page"' : ""}>
        ${icons[section.icon]}
        <span>${escapeHtml(section.label)}</span>
      </button>
    `).join("");

    return `
      <header class="topbar">
        <img class="brand-mark" src="assets/branding/configuration-cover.png" alt="" data-fallback-label="TC">
        <div class="identity">
          <p class="identity__title">The Configuration</p>
          <p class="identity__subtitle">Cameron Lindell Archive</p>
        </div>
        <span class="status">${escapeHtml(archive?.archive.status || "Archive")}</span>
        <button class="animation-toggle" type="button" aria-pressed="${animationsEnabled()}" aria-label="Animated artwork">Motion: ${animationsEnabled() ? "on" : "off"}</button>
      </header>
      <main id="main-content" class="main" tabindex="-1">
        ${loadError ? `<div class="error-banner" role="alert">${escapeHtml(loadError)}</div>` : ""}
        ${content}
      </main>
      <nav class="bottom-nav" aria-label="Archive sections">${navItems}</nav>
    `;
  }

  function fallbackImage(label, className = "") {
    const safe = escapeHtml(label || "Image unavailable");
    return `<div class="image-fallback ${escapeHtml(className)}" role="img" aria-label="${safe}"><span>Image<br>unavailable</span></div>`;
  }

  function imageHtml(path, alt, className) {
    if (!path) return fallbackImage(alt, className);
    return `<img class="${escapeHtml(className)}" src="${escapeHtml(path)}" alt="${escapeHtml(alt)}" loading="lazy" data-fallback="true">`;
  }

  function artworkHtml(path, alt, className, animation) {
    if (!path || !animation) return imageHtml(path, alt, className);
    return `<span class="animated-artwork">
      ${imageHtml(path, alt, className)}
      <video class="animated-artwork__video" data-animation="${escapeHtml(animation)}" poster="${escapeHtml(path)}" autoplay muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
    </span>`;
  }

  function pageHeading(eyebrow, title, count) {
    return `
      <div class="page-heading">
        <div>
          <p class="eyebrow">${escapeHtml(eyebrow)}</p>
          <h1>${escapeHtml(title)}</h1>
        </div>
        ${count != null ? `<span class="record-count">${escapeHtml(count)} records</span>` : ""}
      </div>
    `;
  }

  function emptyState(title = "No records available", detail = "This archive section is ready for approved data.") {
    return `
      <div class="empty-state">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(detail)}</span>
      </div>
    `;
  }

  function homePage() {
    const recentEvidence = archive.evidence.slice(0, 3);
    const quickLinks = [
      ["timeline", "Investigation Timeline", "Chronology"],
      ["dossiers", "Character Dossiers", "Subjects"],
      ["organizations", "Organizations", "Collective organizations"],
      ["atlas", "Atlas", "Public maps"],
      ["cases", "Case Files", "Evidence"],
      ["connections", "Connections", "Relations"],
      ["anomalies", "Anomalies", "Unresolved data"],
      ["locations", "Location Archive", "Places"]
    ].map(([route, title, detail]) => `
      <a class="quick-link" href="#/${route}">
        <strong>${escapeHtml(title)}</strong>
        <small>${escapeHtml(detail)}</small>
      </a>
    `).join("");

    const evidenceCards = recentEvidence.length
      ? recentEvidence.map(evidenceCard).join("")
      : emptyState();

    return `
      ${pageHeading("Digital investigative archive", "Cameron Lindell", null)}
      <section class="hero" aria-label="The Configuration title artwork">
        ${artworkHtml("assets/branding/configuration-cover.png", "The Configuration cover artwork", "", archive.archive.coverAnimation)}
        <div class="hero-copy">
          <p class="eyebrow">Archive interface</p>
          <h1>The Configuration</h1>
          <p>Cameron Lindell's digital investigative archive</p>
        </div>
      </section>
      <section aria-labelledby="quick-heading">
        <div class="section-heading"><h2 id="quick-heading">Archive sections</h2></div>
        <div class="quick-grid">${quickLinks}</div>
      </section>
      <section aria-labelledby="evidence-heading">
        <div class="section-heading">
          <h2 id="evidence-heading">Recent evidence</h2>
          <a href="#/cases">View case files</a>
        </div>
        <div class="card-grid">${evidenceCards}</div>
      </section>
    `;
  }

  function evidenceCard(item) {
    return `
      <article class="card">
        <a class="card-button" href="#/evidence/${encodeURIComponent(item.id)}">
          ${imageHtml(item.asset, item.title, "card-image")}
          <div class="card-copy">
            <span class="tag">${escapeHtml(item.kind)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.summary)}</p>
          </div>
        </a>
      </article>
    `;
  }

  function caseCard(item) {
    return `
      <article class="card case-dossier-card">
        <a class="case-card-button" href="#/case/${encodeURIComponent(item.id)}">
          ${imageHtml(item.artwork, item.title, "case-card-image")}
          <div class="case-card-copy">
            <span class="case-status">${escapeHtml(item.status)}</span>
            <span class="case-id">${escapeHtml(item.id)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.investigatorIntroduction)}</p>
          </div>
        </a>
      </article>
    `;
  }

  function dossierCard(item) {
    const recordLabel = item.kind === "person"
      ? "person"
      : item.kind === "collective"
        ? "collective"
        : item.kind === "organization"
          ? "organization"
          : item.kind;
    return `
      <article class="card dossier-card">
        <a class="card-button" href="#/dossier/${encodeURIComponent(item.id)}">
          ${imageHtml(item.portrait, item.name, "card-image dossier-thumb")}
          <div class="card-copy">
            <span class="tag">${escapeHtml(recordLabel)}</span>
            <h3>${escapeHtml(item.name)}</h3>
            ${item.role ? `<p class="record-role">${escapeHtml(item.role)}</p>` : ""}
            <p>${escapeHtml(item.summary || "Data pending.")}</p>
          </div>
        </a>
      </article>
    `;
  }

  function timelinePage() {
    activeRoute = "timeline";
    const timeline = archive.timeline || [];
    const content = timeline.length
      ? `<ol class="timeline">${timeline.map(item => `
          <li class="timeline-item">
            <time>${escapeHtml(item.date || "Date pending")}</time>
            <p>${escapeHtml(item.summary)}</p>
          </li>`).join("")}</ol>`
      : emptyState("Timeline pending", "No approved chronology entries are in the archive.");
    return `${pageHeading("Investigation", "Investigation Timeline", timeline.length)}${content}`;
  }

  function dossiersPage() {
    activeRoute = "dossiers";
    const dossiers = (archive.subjects || []).filter(item =>
      item.kind === "person" || item.kind === "collective"
    );
    const content = dossiers.length
      ? `<div class="card-grid">${dossiers.map(dossierCard).join("")}</div>`
      : emptyState("No dossiers available", "Future character and organization records will appear here.");
    return `${pageHeading("Character records", "Character Dossiers", dossiers.length)}${content}`;
  }

  function organizationsPage() {
    activeRoute = "organizations";
    const organizations = (archive.subjects || []).filter(item =>
      item.kind === "organization"
    );
    const content = organizations.length
      ? `<div class="card-grid">${organizations.map(dossierCard).join("")}</div>`
      : emptyState("No organizations available", "Future organization records will appear here.");
    return `${pageHeading("Organization records", "Organizations", organizations.length)}${content}`;
  }

  function locationCard(item) {
    const category = (archive.locationCategories || []).find(record => record.id === item.category);
    return `
      <article class="card dossier-card location-card">
        <a class="card-button" href="#/location/${encodeURIComponent(item.id)}">
          ${imageHtml(item.artwork, item.name, "card-image dossier-thumb")}
          <div class="card-copy">
            <span class="tag">${escapeHtml(item.classification || "location")}</span>
            ${category ? `<p class="location-category">${escapeHtml(category.name)}</p>` : ""}
            <h3>${escapeHtml(item.name)}</h3>
            <p>${escapeHtml(item.summary || "Data pending.")}</p>
            <span class="view-location">View Location</span>
          </div>
        </a>
      </article>
    `;
  }

  function locationsPage() {
    activeRoute = "locations";
    const locations = archive.locations || [];
    const content = locations.length
      ? `<div class="card-grid">${locations.map(locationCard).join("")}</div>`
      : emptyState("Locations pending", "No approved location records are in the archive.");
    return `${pageHeading("Geographic and spatial records", "Location Archive", locations.length)}${content}`;
  }

  function locationMetadataHtml(item) {
    const category = (archive.locationCategories || []).find(record => record.id === item.category);
    const metadata = [
      { label: "Classification", value: item.classification || item.kind },
      item.subcategory ? { label: "Category", value: item.subcategory } : null,
      category ? { label: "Record category", value: category.name } : null,
      item.district ? { label: "District", value: item.district } : null,
      item.publicAccess ? { label: "Public access", value: item.publicAccess } : null
    ].filter(Boolean);

    return `
      <dl class="dossier-metadata">
        ${metadata.map(({ label, value }) => `
          <div class="dossier-metadata__row">
            <dt>${escapeHtml(label)}</dt>
            <dd>${escapeHtml(value)}</dd>
          </div>
        `).join("")}
      </dl>
    `;
  }

  function locationRelatedLinksHtml(item) {
    const locations = archive.locations || [];
    const locationLinks = (item.relatedIds || []).map(locationId => {
      const location = locations.find(record => record.id === locationId);
      return location
        ? `<a class="relation-link" href="#/location/${encodeURIComponent(location.id)}">${escapeHtml(location.name)}</a>`
        : "";
    }).join("");
    const recordLinks = (item.relatedRecords || []).map(record => {
      const target = record.id
        ? (archive.subjects || []).find(subject => subject.id === record.id)
        : null;
      return target
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(target.id)}">${escapeHtml(record.name || target.name)}</a>`
        : "";
    }).join("");
    const links = `${locationLinks}${recordLinks}`;

    return links
      ? `<div class="location-frequented">
          <h2>Related Records</h2>
          <div class="relation-list" aria-label="Related locations">${links}</div>
        </div>`
      : "";
  }

  function locationDetailPage(id) {
    activeRoute = "locations";
    const item = (archive.locations || []).find(record => record.id === id);
    if (!item) {
      return `${pageHeading("Location records", "Location not found", null)}
        ${emptyState("Record unavailable", "This location route does not match an approved archive entry.")}`;
    }

    const frequented = (item.frequentedFor || []).map(entry =>
      `<li>${escapeHtml(entry)}</li>`
    ).join("");

    return `
      <a class="detail-back" href="#/locations">Back to locations</a>
      <div class="detail-layout dossier-layout">
        <div class="detail-media dossier-media">${imageHtml(item.artwork, item.name, "")}</div>
        <article class="detail-body location-detail">
          <span class="tag">${escapeHtml(item.classification || item.kind)}</span>
          <p class="eyebrow">Location record</p>
          <h1>${escapeHtml(item.name)}</h1>
          ${locationMetadataHtml(item)}
          <p class="dossier-description">${escapeHtml(item.description)}</p>
          ${item.visualDescription ? `
            <div class="location-frequented">
              <h2>Visual Description</h2>
              <p>${escapeHtml(item.visualDescription)}</p>
            </div>
          ` : ""}
          ${frequented ? `
            <div class="location-frequented">
              <h2>Frequented For</h2>
              <ul>${frequented}</ul>
            </div>
          ` : ""}
          ${locationRelatedLinksHtml(item)}
        </article>
      </div>
    `;
  }

  function caseTextSection(title, text) {
    if (!text) return "";
    return `
      <section class="case-text-section">
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>
      </section>
    `;
  }

  function caseListSection(title, items, state) {
    if (!items || !items.length) return "";
    return `
      <section class="case-text-section case-assessment-section">
        <h2><span class="assessment-dot assessment-dot--${escapeHtml(state)}"></span>${escapeHtml(title)}</h2>
        <ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </section>
    `;
  }

  function caseDetailPage(id) {
    activeRoute = "cases";
    const item = (archive.cases || []).find(record => record.id === id);
    if (!item) {
      return `${pageHeading("Case records", "Case not found", null)}
        ${emptyState("Case unavailable", "This case route does not match an approved investigative dossier.")}`;
    }

    const subjectLinks = (item.relatedSubjectIds || []).map(subjectId => {
      const subject = (archive.subjects || []).find(record => record.id === subjectId);
      return subject
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(subject.id)}">${escapeHtml(subject.name)}</a>`
        : "";
    }).join("");
    const evidenceLinks = (item.evidenceIds || []).map(evidenceId => {
      const evidence = (archive.evidence || []).find(record => record.id === evidenceId);
      return evidence
        ? `<a class="relation-link" href="#/evidence/${encodeURIComponent(evidence.id)}">${escapeHtml(evidence.title)} — ${escapeHtml(evidence.id)}</a>`
        : "";
    }).join("");
    const caseLinks = (item.relatedCaseIds || []).map(caseId => {
      const caseRecord = (archive.cases || []).find(record => record.id === caseId);
      return caseRecord
        ? `<a class="relation-link" href="#/case/${encodeURIComponent(caseRecord.id)}">${escapeHtml(caseRecord.title)} — ${escapeHtml(caseRecord.id)}</a>`
        : "";
    }).join("");
    const organizationLinks = (item.relatedOrganizationIds || []).map(orgId => {
      const organization = (archive.subjects || []).find(record => record.id === orgId);
      return organization
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(organization.id)}">${escapeHtml(organization.name)}</a>`
        : "";
    }).join("");

    return `
      <a class="detail-back case-detail-back" href="#/cases">Back to Case Files</a>
      <article class="case-dossier">
        <header class="case-dossier-header">
          ${artworkHtml(item.artwork, item.title, "case-detail-image", item.animation)}
          <div class="case-header-copy">
            <p class="case-id">${escapeHtml(item.id)}</p>
            <h1>${escapeHtml(item.title)}</h1>
            <dl class="dossier-metadata case-metadata">
              <div class="dossier-metadata__row"><dt>Author</dt><dd>${escapeHtml(item.author)}</dd></div>
              <div class="dossier-metadata__row"><dt>Classification</dt><dd>${escapeHtml(item.classification)}</dd></div>
              <div class="dossier-metadata__row"><dt>Status</dt><dd>${escapeHtml(item.status)}</dd></div>
              <div class="dossier-metadata__row"><dt>Source</dt><dd>${escapeHtml(item.source)}</dd></div>
              ${item.location ? `<div class="dossier-metadata__row"><dt>Location</dt><dd>${escapeHtml(item.location)}</dd></div>` : ""}
              ${item.chronology ? `<div class="dossier-metadata__row"><dt>Chronology</dt><dd>${escapeHtml(item.chronology)}</dd></div>` : ""}
            </dl>
          </div>
        </header>
        <div class="case-document-body">
          ${caseTextSection("Investigator's Introduction", item.investigatorIntroduction)}
          ${caseTextSection("Incident Summary", item.incidentSummary)}
          ${caseTextSection("Field Observations", item.fieldObservations)}
          ${caseTextSection("Personal Assessment", item.personalAssessment)}
          ${caseTextSection("Investigative Significance", item.investigativeSignificance)}
          ${caseListSection("Evidence Assessment — Verified", item.verifiedEvidence, "verified")}
          ${caseListSection("Evidence Assessment — Reported Observations", item.reportedObservations, "unresolved")}
          ${caseListSection("Evidence Assessment — Unresolved", item.unresolvedFindings, "unresolved")}
          ${caseTextSection("Supplementary Observation — The Protective Working", item.supplementaryObservation)}
          ${caseTextSection("Final Annotation", item.finalAnnotation)}
          ${subjectLinks || evidenceLinks || caseLinks ? `
            <section class="case-text-section">
              <h2>Related Records</h2>
              <div class="relation-list" aria-label="Related case records">${subjectLinks}${evidenceLinks}${caseLinks}</div>
            </section>
          ` : ""}
        </div>
      </article>
    `;
  }

  function atlasCard(item) {
    return `
      <article class="card dossier-card location-card">
        <a class="card-button" href="#/atlas/${encodeURIComponent(item.id)}">
          ${imageHtml(item.artwork, item.name, "card-image dossier-thumb atlas-thumb")}
          <div class="card-copy">
            <span class="tag">${escapeHtml(item.classification)}</span>
            <h3>${escapeHtml(item.name)}</h3>
            <p>${escapeHtml(item.summary)}</p>
            <span class="view-location">Open Atlas Reference</span>
          </div>
        </a>
      </article>
    `;
  }

  function atlasPage() {
    activeRoute = "atlas";
    const references = archive.atlas || [];
    const content = references.length
      ? `<div class="card-grid">${references.map(atlasCard).join("")}</div>`
      : emptyState("Atlas references pending", "No approved public maps are in the archive.");
    return `${pageHeading("Public geographic references", "Atlas", references.length)}${content}`;
  }

  function atlasDetailPage(id) {
    activeRoute = "atlas";
    const item = (archive.atlas || []).find(record => record.id === id);
    if (!item) {
      return `${pageHeading("Atlas references", "Map not found", null)}
        ${emptyState("Reference unavailable", "This atlas route does not match an approved public map.")}`;
    }

    const locations = archive.locations || [];
    const relatedLinks = (item.relatedIds || []).map(locationId => {
      const location = locations.find(record => record.id === locationId);
      return location
        ? `<a class="relation-link" href="#/location/${encodeURIComponent(location.id)}">${escapeHtml(location.name)}</a>`
        : "";
    }).join("");

    const labels = (item.mapLabels || []).map(label =>
      `<li>${escapeHtml(label)}</li>`
    ).join("");

    return `
      <a class="detail-back" href="#/atlas">Back to atlas</a>
      <div class="atlas-layout">
        <div class="detail-media atlas-media">${imageHtml(item.artwork, item.name, "")}</div>
        <article class="detail-body location-detail">
          <span class="tag">${escapeHtml(item.classification)}</span>
          <p class="eyebrow">Atlas reference</p>
          <h1>${escapeHtml(item.name)}</h1>
          <p class="dossier-description">${escapeHtml(item.description)}</p>
          ${labels ? `
            <div class="location-frequented">
              <h2>Map Labels</h2>
              <ul>${labels}</ul>
            </div>
          ` : ""}
          ${relatedLinks ? `
            <div class="location-frequented">
              <h2>Related Records</h2>
              <div class="relation-list" aria-label="Related locations">${relatedLinks}</div>
            </div>
          ` : ""}
        </article>
      </div>
    `;
  }

  function casesPage() {
    activeRoute = "cases";
    const evidence = archive.evidence || [];
    const cases = archive.cases || [];
    const banner = `<section class="case-archive-banner" aria-label="Case archive banner">
      ${artworkHtml("assets/case-files/case-archive-banner.png", "The Configuration case archive", "", archive.archive.caseBannerAnimation)}
      <div class="case-banner-copy">
        <p class="eyebrow">Investigative case archive</p>
        <h1>Case Files</h1>
      </div>
    </section>`;
    const caseCards = cases.length
      ? `<div class="case-grid">${cases.map(caseCard).join("")}</div>`
      : emptyState("No investigative dossiers available", "Approved case records will appear here.");
    const evidenceCards = evidence.length
      ? `<div class="card-grid">${evidence.map(evidenceCard).join("")}</div>`
      : emptyState("No image evidence available", "Approved image evidence will appear here.");
    return `<div class="case-archive">${banner}
      <section class="case-section" aria-labelledby="investigation-cases-heading">
        <div class="section-heading"><h2 id="investigation-cases-heading">Investigative dossiers</h2><span class="record-count">${cases.length} records</span></div>
        ${caseCards}
      </section>
      <section class="case-section" aria-labelledby="image-evidence-heading">
        <div class="section-heading"><h2 id="image-evidence-heading">Image evidence</h2><span class="record-count">${evidence.length} records</span></div>
        ${evidenceCards}
      </section></div>`;
  }

  function genericListPage(route, title, eyebrow, key) {
    activeRoute = route;
    const records = archive[key] || [];
    const content = records.length
      ? `<div class="card-grid">${records.map(record => `
          <article class="card">
            <div class="card-button">
              ${imageHtml(record.asset || record.portrait, record.name || record.title, "card-image")}
              <div class="card-copy">
                <span class="tag">${escapeHtml(record.kind || "Record")}</span>
                <h3>${escapeHtml(record.name || record.title)}</h3>
                <p>${escapeHtml(record.summary || "Data pending.")}</p>
              </div>
            </div>
          </article>`).join("")}</div>`
      : emptyState(`${title} pending`, "No approved entries are in this archive section.");
    return `${pageHeading(eyebrow, title, records.length)}${content}`;
  }

  function anomalyCard(item) {
    const human = item.category === "human";
    const image = item.portrait || item.mainThumbnail;
    const accent = human ? (item.accent || "#E58C8C") : "#9A9A9A";
    return `
      <article class="card anomaly-card ${human ? "anomaly-card--human" : "anomaly-card--incident"}" style="--anomaly-accent:${escapeHtml(accent)}">
        <a class="anomaly-card-button" href="#/anomaly/${encodeURIComponent(item.id)}">
          ${image ? imageHtml(image, item.name, "anomaly-card-image") : `<div class="anomaly-card-text-mark" role="img" aria-label="Text-based anomaly record">TEXT<br>RECORD</div>`}
          <div class="anomaly-card-copy">
            <span class="anomaly-category">${escapeHtml(item.category === "human" ? "Human anomaly" : "Incident anomaly")}</span>
            <span class="anomaly-id">${escapeHtml(item.id)}</span>
            <h3>${escapeHtml(item.name)}</h3>
            ${item.workingDesignation ? `<p class="anomaly-designation">${escapeHtml(item.workingDesignation)}</p>` : ""}
            <p>${escapeHtml(item.status)}</p>
          </div>
        </a>
      </article>
    `;
  }

  function anomaliesPage() {
    activeRoute = "anomalies";
    const anomalies = archive.anomalies || [];
    const human = anomalies.filter(item => item.category === "human");
    const incidents = anomalies.filter(item => item.category === "incident");
    const humanGrid = human.length
      ? `<div class="anomaly-grid">${human.map(anomalyCard).join("")}</div>`
      : emptyState("Human anomalies pending", "No approved human anomalies are registered.");
    const incidentGrid = incidents.length
      ? `<div class="anomaly-grid">${incidents.map(anomalyCard).join("")}</div>`
      : emptyState("Incident anomalies pending", "No approved incident anomalies are registered.");

    return `
      ${pageHeading("Registry", "Anomalies", anomalies.length)}
      <section class="anomaly-section" aria-labelledby="human-anomalies-heading">
        <div class="section-heading"><h2 id="human-anomalies-heading">Human Anomalies</h2><span class="record-count">${human.length} records</span></div>
        ${humanGrid}
      </section>
      <section class="anomaly-section" aria-labelledby="incident-anomalies-heading">
        <div class="section-heading"><h2 id="incident-anomalies-heading">Incident Anomalies</h2><span class="record-count">${incidents.length} records</span></div>
        ${incidentGrid}
      </section>
    `;
  }

  function anomalyRelationshipLinks(item) {
    const subjectLinks = (item.subjectIds || []).map(subjectId => {
      const subject = (archive.subjects || []).find(record => record.id === subjectId);
      return subject
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(subject.id)}">${escapeHtml(subject.name)}</a>`
        : "";
    }).join("");

    const anomalyLinks = (item.relatedAnomalyIds || []).map(anomalyId => {
      const anomaly = (archive.anomalies || []).find(record => record.id === anomalyId);
      return anomaly
        ? `<a class="relation-link" href="#/anomaly/${encodeURIComponent(anomaly.id)}">${escapeHtml(anomaly.name)}</a>`
        : "";
    }).join("");
    const locationLinks = (item.relatedLocationIds || []).map(locationId => {
      const location = (archive.locations || []).find(record => record.id === locationId);
      return location
        ? `<a class="relation-link" href="#/location/${encodeURIComponent(location.id)}">${escapeHtml(location.name)}</a>`
        : "";
    }).join("");
    const caseLinks = (item.relatedCaseIds || []).map(caseId => {
      const caseRecord = (archive.cases || []).find(record => record.id === caseId);
      return caseRecord
        ? `<a class="relation-link" href="#/case/${encodeURIComponent(caseRecord.id)}">${escapeHtml(caseRecord.title)} — ${escapeHtml(caseRecord.id)}</a>`
        : "";
    }).join("");
    const subjectLink = item.subjectId
      ? (archive.subjects || []).find(record => record.id === item.subjectId)
      : null;
    const existingSubjectLink = subjectLink
      ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(subjectLink.id)}">${escapeHtml(subjectLink.name)}</a>`
      : "";
    const organizationLinks = (item.relatedOrganizationIds || []).map(orgId => {
      const organization = (archive.subjects || []).find(record => record.id === orgId);
      return organization
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(organization.id)}">${escapeHtml(organization.name)}</a>`
        : "";
    }).join("");
    const links = `${subjectLinks}${existingSubjectLink}${organizationLinks}${anomalyLinks}${locationLinks}${caseLinks}`;

    return links
      ? `<section class="anomaly-copy-section"><h2>Related Records</h2><div class="relation-list" aria-label="Related anomaly records">${links}</div></section>`
      : "";
  }

  function anomalyDetailPage(id) {
    activeRoute = "anomalies";
    const item = (archive.anomalies || []).find(record => record.id === id);
    if (!item) {
      return `${pageHeading("Anomaly Registry", "Anomaly not found", null)}
        ${emptyState("Record unavailable", "This anomaly route does not match an approved registry entry.")}`;
    }

    const accent = item.category === "human" ? item.accent : "#9A9A9A";
    const interests = (item.investigativeInterests || []).map(entry =>
      `<li>${escapeHtml(entry)}</li>`
    ).join("");

    const illustrations = (item.illustrations || []).map(entry => `
      <figure class="anomaly-illustration">
        ${imageHtml(entry.asset, entry.alt, "")}
        <figcaption>
          <strong>${escapeHtml(entry.title)}</strong>
          <span>Thematic reconstruction; not CCTV evidence.</span>
        </figcaption>
      </figure>
    `).join("");

    const unresolved = (item.unresolvedQuestions || []).map(entry =>
      `<li>${escapeHtml(entry)}</li>`
    ).join("");
    const unverifiedAssociations = (item.unverifiedAssociations || []).map(entry =>
      `<li>${escapeHtml(entry)}</li>`
    ).join("");

    const image = item.category === "human"
      ? item.portrait
      : item.mainThumbnail;
    const subject = item.category === "human" && item.subjectId
      ? (archive.subjects || []).find(record => record.id === item.subjectId)
      : null;
    const animation = item.animation || (subject && subject.portrait === image ? subject.animation : null);

    return `
      <a class="detail-back anomaly-detail-back" href="#/anomalies">Back to Anomalies</a>
      <article class="anomaly-dossier ${item.category === "human" ? "anomaly-dossier--human" : "anomaly-dossier--incident"}" style="--anomaly-accent:${escapeHtml(accent)}">
        <header class="anomaly-dossier-header">
          ${image ? `<div class="anomaly-detail-media">${artworkHtml(image, item.name, "", animation)}</div>` : ""}
          <div class="anomaly-header-copy">
            <p class="anomaly-id">${escapeHtml(item.id)}</p>
            <p class="anomaly-category">${escapeHtml(item.category === "human" ? "Human anomaly" : "Incident anomaly")}</p>
            <h1>${escapeHtml(item.name)}</h1>
            <dl class="dossier-metadata anomaly-metadata">
              <div class="dossier-metadata__row"><dt>Classification</dt><dd>${escapeHtml(item.classification)}</dd></div>
              ${item.workingDesignation ? `<div class="dossier-metadata__row"><dt>Working designation</dt><dd>${escapeHtml(item.workingDesignation)}</dd></div>` : ""}
              <div class="dossier-metadata__row"><dt>Status</dt><dd>${escapeHtml(item.status)}</dd></div>
              <div class="dossier-metadata__row"><dt>Investigator</dt><dd>${escapeHtml(item.investigator)}</dd></div>
              ${item.age != null ? `<div class="dossier-metadata__row"><dt>Age</dt><dd>${escapeHtml(item.age)}</dd></div>` : ""}
              ${item.associatedIncident ? `<div class="dossier-metadata__row"><dt>Associated incident</dt><dd>${escapeHtml(item.associatedIncident)}</dd></div>` : ""}
              ${item.sourceContinuity ? `<div class="dossier-metadata__row"><dt>Source continuity</dt><dd>${escapeHtml(item.sourceContinuity)}</dd></div>` : ""}
              ${item.associatedIndividuals ? `<div class="dossier-metadata__row"><dt>Associated individuals</dt><dd>${escapeHtml(item.associatedIndividuals)}</dd></div>` : ""}
              ${item.associatedLocations ? `<div class="dossier-metadata__row"><dt>Associated locations</dt><dd>${escapeHtml(item.associatedLocations)}</dd></div>` : ""}
              ${item.associatedOrganization ? `<div class="dossier-metadata__row"><dt>Associated organization</dt><dd>${escapeHtml(item.associatedOrganization)}</dd></div>` : ""}
            </dl>
          </div>
        </header>
        <div class="anomaly-document">
          ${item.summary ? `<section class="anomaly-copy-section"><h2>Summary</h2><p>${escapeHtml(item.summary).replace(/\n/g, "<br>")}</p></section>` : ""}
          ${item.illustratedReconstruction ? `<section class="anomaly-copy-section"><h2>Illustrated Incident Reconstruction</h2><p>${escapeHtml(item.illustratedReconstruction)}</p></section>` : ""}
          ${interests.length ? `<section class="anomaly-copy-section"><h2>Investigative Interests</h2><ul>${interests}</ul></section>` : ""}
          ${unresolved.length ? `<section class="anomaly-copy-section"><h2>Unresolved Questions</h2><ul>${unresolved}</ul></section>` : ""}
          ${unverifiedAssociations.length ? `<section class="anomaly-copy-section"><h2>Direct Associations — Unverified</h2><ul>${unverifiedAssociations}</ul></section>` : ""}
          ${illustrations}
          ${item.annotation ? `<section class="anomaly-copy-section anomaly-annotation"><h2>Cameron's Annotation</h2><p>${escapeHtml(item.annotation).replace(/\n/g, "<br>")}</p></section>` : ""}
          ${anomalyRelationshipLinks(item)}
        </div>
      </article>
    `;
  }

  function dossierMetadataHtml(item) {
    const founder = item.founderId
      ? archive.subjects.find(record => record.id === item.founderId)
      : null;
    const metadata = [
      { label: "Classification", value: item.classification || item.kind },
      item.role ? { label: "Role", value: item.role } : null,
      item.relationship ? { label: "Relationship", value: item.relationship } : null,
      item.association ? { label: "Association", value: item.association } : null,
      item.knownAlias ? { label: "Known alias", value: item.knownAlias } : null,
      item.additionalAlias ? { label: "Additional alias", value: item.additionalAlias } : null,
      item.realName ? { label: "Real name", value: item.realName } : null,
      item.spiritualLeader ? { label: "Spiritual leader", value: item.spiritualLeader } : null,
      item.leaderTitle ? { label: "Title", value: item.leaderTitle } : null,
      item.anomalousActivity ? { label: "Anomalous activity", value: item.anomalousActivity } : null,
      item.workingDesignation ? { label: "Working designation", value: item.workingDesignation } : null,
      item.age != null ? { label: "Age", value: item.age } : null,
      item.height ? { label: "Height", value: item.height } : null,
      item.occupation ? { label: "Occupation", value: item.occupation } : null,
      item.formerOccupation ? { label: "Former occupation", value: item.formerOccupation } : null,
      item.archiveRole ? { label: "Archive role", value: item.archiveRole } : null,
      item.affiliation ? { label: "Affiliation", value: item.affiliation } : null,
      item.position ? { label: "Position", value: item.position } : null,
      item.specialization ? { label: "Specialization", value: item.specialization } : null,
      item.occultKnowledge ? { label: "Occult knowledge", value: item.occultKnowledge } : null,
      item.capabilities ? { label: "Capabilities", value: item.capabilities } : null,
      item.directContact ? { label: "Direct contact", value: item.directContact } : null,
      item.members != null ? { label: "Members", value: item.members } : null,
      founder ? {
        label: "Founder",
        value: `<a href="#/dossier/${encodeURIComponent(founder.id)}">${escapeHtml(founder.name)}</a>`
      } : null,
      item.base ? { label: "Base", value: item.base } : null,
      item.discipline ? { label: "Discipline", value: item.discipline } : null,
      item.disposition ? { label: "Disposition", value: item.disposition } : null,
      item.location ? { label: "Location", value: item.location } : null,
      item.status ? { label: "Status", value: item.status } : null
    ].filter(Boolean);

    return `
      <dl class="dossier-metadata">
        ${metadata.map(({ label, value }) => `
          <div class="dossier-metadata__row">
            <dt>${escapeHtml(label)}</dt>
            <dd>${label === "Founder" ? value : escapeHtml(value)}</dd>
          </div>
        `).join("")}
      </dl>
    `;
  }

  function dossierFieldNotesHtml(item) {
    const entries = [];
    if (item.profile) {
      entries.push({ heading: "Investigative field notes", notes: item.profile });
    }
    if (item.kind !== "organization" && item.personalNotes) {
      entries.push({
        heading: item.personalNotesLabel || "Cameron's personal notes",
        notes: item.personalNotes
      });
    }
    if (!entries.length && item.kind !== "organization") {
      entries.push({ heading: "Investigative field notes", notes: "Data pending." });
    }
    return entries.map(({ heading, notes }) => `
      <details class="field-notes">
        <summary>${escapeHtml(heading)}</summary>
        <p>${escapeHtml(notes)}</p>
      </details>
    `).join("");
  }

  function dossierRelatedLinksHtml(item) {
    const evidenceLinks = (item.evidenceIds || []).map(evidenceId => {
      const evidence = archive.evidence.find(record => record.id === evidenceId);
      return evidence
        ? `<a class="relation-link" href="#/evidence/${encodeURIComponent(evidence.id)}">${escapeHtml(evidence.title)}</a>`
        : "";
    }).join("");
    const relatedIds = [...new Set(item.relatedIds || [])];
    const relatedLinks = relatedIds.map(subjectId => {
      const subject = archive.subjects.find(record => record.id === subjectId);
      return subject
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(subject.id)}">${escapeHtml(subject.name)}</a>`
        : "";
    }).join("");
    const relatedRecords = (item.relatedRecords || []).map(record => {
      const name = typeof record === "string" ? record : record.name;
      const target = record.id
        ? archive.subjects.find(subject => subject.id === record.id)
        : null;

      return target
        ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(target.id)}">${escapeHtml(name)}</a>`
        : `<span class="relation-link relation-link--pending" aria-label="${escapeHtml(name)} pending reference">${escapeHtml(name)}<small>Pending reference</small></span>`;
    }).join("");
    const links = `${evidenceLinks}${relatedLinks}${relatedRecords}`;

    return links
      ? `<div class="relation-list" aria-label="Related records and evidence">${links}</div>`
      : "";
  }

  function dossierDetail(item) {
    const returnRoute = item.kind === "organization" ? "organizations" : "dossiers";
    const recordLabel = item.kind === "person"
      ? "person"
      : item.kind === "collective"
        ? "collective"
        : item.kind === "organization"
          ? "organization"
          : item.kind;
    const returnLabel = item.kind === "organization" ? "Back to organizations" : "Back to dossiers";
    return `
      <a class="detail-back" href="#/${returnRoute}">${returnLabel}</a>
      <div class="detail-layout dossier-layout">
        <div class="detail-media dossier-media">${artworkHtml(item.portrait, item.name, "", item.animation)}</div>
        <article class="detail-body">
          <span class="tag">${escapeHtml(recordLabel)}</span>
          <p class="eyebrow">Dossier record</p>
          <h1>${escapeHtml(item.name)}</h1>
          ${dossierMetadataHtml(item)}
          ${item.description ? `
            ${item.descriptionLabel ? `<p class="dossier-section-label">${escapeHtml(item.descriptionLabel)}</p>` : ""}
            <p class="dossier-description">${escapeHtml(item.description)}</p>
          ` : ""}
          ${item.publicDoctrine ? `
            <blockquote class="organization-doctrine">
              <span>Public doctrine</span>
              <p>${escapeHtml(item.publicDoctrine)}</p>
            </blockquote>
          ` : ""}
          ${item.leaderPortrait ? `
            <section class="organization-leadership" aria-label="Leadership profile">
              <div class="leadership-portrait">${imageHtml(item.leaderPortrait, `${item.spiritualLeader} — ${item.leaderTitle}`, "")}</div>
              <div class="leadership-copy">
                <h2>${escapeHtml(item.spiritualLeader)} — ${escapeHtml(item.leaderTitle)}</h2>
                ${item.leaderProfile ? `<p>${escapeHtml(item.leaderProfile).replace(/\n/g, "<br>")}</p>` : ""}
              </div>
            </section>
          ` : ""}
          ${item.frequentedFor && item.frequentedFor.length ? `
            <section class="organization-frequented">
              <h2>Frequented For</h2>
              <ul>${item.frequentedFor.map(entry => `<li>${escapeHtml(entry)}</li>`).join("")}</ul>
            </section>
          ` : ""}
          ${item.kind === "organization" && item.personalNotes ? `
            <details class="organization-investigation-notes">
              <summary>Cameron Lindell — Personal Investigative Notes</summary>
              <p>${escapeHtml(item.personalNotes).replace(/\n/g, "<br>")}</p>
            </details>
          ` : ""}
          ${item.suspectedPhenomena && item.suspectedPhenomena.length ? `
            <section class="organization-frequented organization-phenomena">
              <h2>Suspected Anomalous Phenomena</h2>
              <ul>${item.suspectedPhenomena.map(entry => `<li>${escapeHtml(entry)}</li>`).join("")}</ul>
            </section>
          ` : ""}
          ${dossierFieldNotesHtml(item)}
          ${dossierRelatedLinksHtml(item)}
        </article>
      </div>
    `;
  }

  function detailPage(type, id) {
    const isEvidence = type === "evidence";
    if (isEvidence) activeRoute = "cases";

    if (isEvidence) {
      const item = (archive.evidence || []).find(record => record.id === id);
      if (!item) {
        return `${pageHeading("Case records", "Evidence not found", null)}
          ${emptyState("Record unavailable", "This evidence route does not match an approved archive entry.")}`;
      }

      const subjectLinks = (item.subjectIds || []).map(subjectId => {
        const subject = archive.subjects.find(record => record.id === subjectId);
        return subject ? `<a class="relation-link" href="#/dossier/${encodeURIComponent(subject.id)}">${escapeHtml(subject.name)}</a>` : "";
      }).join("");

      return `
        ${pageHeading("Case record", item.title, null)}
        <div class="detail-layout">
          <div class="detail-media">${imageHtml(item.asset, item.title, "")}</div>
          <article class="detail-body">
            <span class="tag">${escapeHtml(item.kind)}</span>
            <h1>${escapeHtml(item.title)}</h1>
            <p>${escapeHtml(item.summary)}</p>
            ${subjectLinks ? `<div class="relation-list" aria-label="Related subjects">${subjectLinks}</div>` : ""}
          </article>
        </div>
      `;
    }

    const item = (archive.subjects || []).find(record => record.id === id);
    if (!item) {
      return `${pageHeading("Archive subjects", "Dossier not found", null)}
        ${emptyState("Record unavailable", "This dossier route does not match an approved archive entry.")}`;
    }

    activeRoute = item.kind === "organization"
      ? "organizations"
      : "dossiers";
    return dossierDetail(item);
  }

  function render() {
    stopArtwork();
    if (!archive) {
      app.innerHTML = shellHtml(emptyState("Archive unavailable", "The local archive data could not be loaded."));
      bindShell();
      return;
    }

    const parts = routeParts();
    syncRouteHistory();
    syncTelegramBackButton();
    activeRoute = "";
    let content;

    switch (parts[0]) {
      case "home":
        content = homePage();
        break;
      case "timeline":
        content = timelinePage();
        break;
      case "dossiers":
        content = dossiersPage();
        break;
      case "organizations":
        content = organizationsPage();
        break;
      case "dossier":
        content = detailPage("dossier", parts[1] || "");
        break;
      case "case":
        content = caseDetailPage(parts[1] || "");
        break;
      case "atlas":
        content = parts[1]
          ? atlasDetailPage(parts[1])
          : atlasPage();
        break;
      case "location":
        content = locationDetailPage(parts[1] || "");
        break;
      case "cases":
        content = casesPage();
        break;
      case "evidence":
        content = detailPage("evidence", parts[1] || "");
        break;
      case "anomaly":
        content = anomalyDetailPage(parts[1] || "");
        break;
      case "connections":
        content = genericListPage("connections", "Connections", "Relationship map", "connections");
        break;
      case "anomalies":
        content = anomaliesPage();
        break;
      case "locations":
        content = locationsPage();
        break;
      default:
        content = `${pageHeading("Archive", "Section not found", null)}
          ${emptyState("Unknown archive route", "Return to the archive from the navigation.")}`;
    }

    app.innerHTML = shellHtml(content);
    bindShell();
    bindImages();
    bindArtwork();

    const main = document.querySelector("#main-content");
    if (main) main.focus({ preventScroll: true });
  }

  function bindShell() {
    const toggle = app.querySelector(".animation-toggle");
    toggle.addEventListener("click", () => {
      animationPreference = !animationsEnabled();
      try {
        localStorage.setItem(animationPreferenceKey, animationPreference ? "on" : "off");
      } catch (error) {
        console.warn("Animation preference could not be saved to local storage.", error);
      }
      updateAnimationToggle();
      refreshArtwork();
    });

    app.querySelectorAll("[data-route]").forEach(button => {
      button.addEventListener("click", () => navigate(button.dataset.route));
    });

    app.querySelectorAll(".quick-link").forEach(link => {
      link.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "instant" });
      });
    });
  }

  function updateAnimationToggle() {
    const toggle = app.querySelector(".animation-toggle");
    if (!toggle) return;
    toggle.setAttribute("aria-pressed", String(animationsEnabled()));
    toggle.textContent = `Motion: ${animationsEnabled() ? "on" : "off"}`;
  }

  function stopArtwork() {
    if (artworkObserver) artworkObserver.disconnect();
    artworkObserver = null;
    app.querySelectorAll(".animated-artwork__video").forEach(video => {
      video.pause();
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    });
  }

  function refreshArtwork() {
    app.querySelectorAll(".animated-artwork__video").forEach(video => {
      const visible = video.dataset.visible === "true";
      if (!animationsEnabled() || document.hidden || !visible || video.dataset.failed === "true") {
        video.pause();
        video.classList.remove("is-playing");
        return;
      }
      if (!video.getAttribute("src")) video.src = video.dataset.animation;
      if (!video.paused) return;
      video.play().then(() => {
        if (!video.paused && video.isConnected) video.classList.add("is-playing");
      }).catch(error => {
        if (error.name === "AbortError") return;
        video.dataset.failed = "true";
        video.classList.remove("is-playing");
        console.warn("Animated artwork could not play; showing the static image.", error);
      });
    });
  }

  function bindArtwork() {
    const videos = app.querySelectorAll(".animated-artwork__video");
    videos.forEach(video => {
      video.addEventListener("error", () => {
        video.dataset.failed = "true";
        video.classList.remove("is-playing");
        console.warn("Animated artwork could not be loaded; showing the static image.", video.dataset.animation);
      }, { once: true });
    });
    if ("IntersectionObserver" in window) {
      artworkObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          entry.target.dataset.visible = String(entry.isIntersecting);
        });
        refreshArtwork();
      });
      videos.forEach(video => artworkObserver.observe(video));
    } else {
      updateArtworkVisibility();
    }
  }

  function updateArtworkVisibility() {
    if (artworkObserver) return;
    app.querySelectorAll(".animated-artwork__video").forEach(video => {
      const bounds = video.getBoundingClientRect();
      video.dataset.visible = String(bounds.bottom > 0 && bounds.top < window.innerHeight && bounds.right > 0 && bounds.left < window.innerWidth);
    });
    refreshArtwork();
  }

  function bindImages() {
    app.querySelectorAll("img[data-fallback]").forEach(image => {
      image.addEventListener("error", () => {
        const fallback = document.createElement("div");
        fallback.className = `image-fallback${image.classList.contains("dossier-thumb") ? " dossier-thumb" : ""}`;
        fallback.setAttribute("role", "img");
        fallback.setAttribute("aria-label", `${image.alt || "Image"} unavailable`);
        fallback.innerHTML = "<span>Image<br>unavailable</span>";
        image.replaceWith(fallback);
      }, { once: true });
    });

    app.querySelectorAll("img[data-fallback-label]").forEach(image => {
      image.addEventListener("error", () => {
        const fallback = document.createElement("span");
        fallback.className = "brand-mark";
        fallback.setAttribute("aria-hidden", "true");
        fallback.style.display = "grid";
        fallback.style.placeItems = "center";
        fallback.style.fontSize = "0.7rem";
        fallback.textContent = image.dataset.fallbackLabel;
        image.replaceWith(fallback);
      }, { once: true });
    });
  }

  async function loadArchive() {
    try {
      const response = await fetch("data/archive.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Archive data returned HTTP ${response.status}`);
      archive = await response.json();
    } catch (error) {
      loadError = "Could not load the local archive data.";
      console.error(error);
    }
    render();
  }

  window.addEventListener("hashchange", render);
  document.addEventListener("visibilitychange", refreshArtwork);
  window.addEventListener("scroll", updateArtworkVisibility, { passive: true });
  window.addEventListener("resize", updateArtworkVisibility);
  const onMotionChange = () => {
    if (animationPreference === null) {
      updateAnimationToggle();
      refreshArtwork();
    }
  };
  if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
  else motionQuery.addListener(onMotionChange);
  setupTelegram();
  loadArchive();
})();
