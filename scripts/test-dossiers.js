const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "js", "app.js"), "utf8");
const archive = JSON.parse(fs.readFileSync(path.join(root, "data", "archive.json"), "utf8"));

async function renderDossier(data, id, type = "dossier") {
  const app = {
    innerHTML: "",
    querySelector: () => ({ addEventListener() {} }),
    querySelectorAll: () => []
  };
  const window = {
    location: { hash: `#/${type}/${id}` },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}
  };
  const document = {
    querySelector: selector => selector === "#app" ? app : { focus() {} },
    addEventListener() {}
  };
  const context = {
    window, document, console,
    localStorage: { getItem: () => null },
    fetch: async () => ({ ok: true, json: async () => data })
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setImmediate(resolve));
  return app.innerHTML;
}

function escaped(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function occurrences(text, fragment) {
  return text.split(fragment).length - 1;
}

test("dossiers display each supplied profile and personal note once", async () => {
  for (const subject of archive.subjects) {
    const html = await renderDossier(archive, subject.id);
    if (subject.profile) {
      assert.equal(occurrences(html, escaped(subject.profile)), 1, subject.id);
    }
    if (subject.personalNotes) {
      const notes = escaped(subject.personalNotes);
      const rendered = subject.kind === "organization" ? notes.replace(/\n/g, "<br>") : notes;
      assert.equal(occurrences(html, rendered), 1, subject.id);
    }
  }
});

test("profiles and personal notes can coexist for people and organizations", async () => {
  for (const kind of ["person", "organization"]) {
    const subject = {
      id: `TEST-${kind}`, name: "Test", kind,
      profile: "A distinct profile.", personalNotes: "Distinct personal notes."
    };
    const data = { ...archive, subjects: [...archive.subjects, subject] };
    const html = await renderDossier(data, subject.id);
    assert.equal(occurrences(html, subject.profile), 1);
    assert.equal(occurrences(html, subject.personalNotes), 1);
  }
});

test("character dossier animations use their portraits as posters", async () => {
  const records = [
    ["PERSON-MADDOX-BENTLEY", "maddox-bentley"],
    ["PERSON-KAIDEN-MATEO", "kaiden-mateo"]
  ];
  for (const [id, name] of records) {
    const html = await renderDossier(archive, id);
    assert.match(html, new RegExp(`data-animation="assets/animations/${name}\\.optimized\\.mp4"`));
    assert.match(html, new RegExp(`poster="assets/characters/${name}\\.png"`));
  }
});

test("anomaly dossiers animate linked characters and independently animated anomalies", async () => {
  const records = [
    ["CONFIG-ANOMALY-001", "kaiden-mateo"],
    ["CONFIG-ANOMALY-002", "maddox-bentley"],
    ["CONFIG-ANOMALY-003", "steven-rinn"],
    ["CONFIG-ANOMALY-004", "roman-aster"]
  ];
  for (const [id, name] of records) {
    const html = await renderDossier(archive, id, "anomaly");
    assert.match(html, new RegExp(`data-animation="assets/animations/${name}\\.optimized\\.mp4"`));
    assert.match(html, new RegExp(`poster="assets/characters/${name}\\.png"`));
  }
});

test("anomaly-specific animations take precedence and linked portraits must match", async () => {
  const original = archive.anomalies.find(item => item.id === "CONFIG-ANOMALY-001");
  for (const [changes, expected] of [
    [{ animation: "assets/animations/alternate.mp4" }, "assets/animations/alternate.mp4"],
    [{ portrait: "assets/characters/other.png" }, null],
    [{ subjectId: "PERSON-MISSING" }, null]
  ]) {
    const item = { ...original, ...changes };
    const data = { ...archive, anomalies: [item] };
    const html = await renderDossier(data, item.id, "anomaly");
    if (expected) {
      assert.ok(html.includes(`data-animation="${expected}"`));
    } else {
      assert.doesNotMatch(html, /<video\b/);
    }
  }
});

test("character and anomaly directory thumbnails remain static", async () => {
  for (const section of ["dossiers", "anomalies"]) {
    const html = await renderDossier(archive, "", section);
    assert.doesNotMatch(html, /<video\b/);
  }
});
