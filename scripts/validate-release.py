import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
errors = []


def read_json(relative_path):
    path = ROOT / relative_path
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as error:
        errors.append(f"{relative_path}: invalid JSON ({error})")
        return None


manifest = read_json("asset-manifest.json")
if manifest:
    for asset in manifest.get("assets", []):
        path = ROOT / asset["path"]
        if not path.is_file():
            errors.append(f"{asset['id']}: missing file {asset['path']}")
            continue

        data = path.read_bytes()
        actual_hash = hashlib.sha256(data).hexdigest().upper()
        if len(data) != asset["bytes"]:
            errors.append(f"{asset['id']}: size mismatch")
        if actual_hash != asset["sha256"].upper():
            errors.append(f"{asset['id']}: SHA-256 mismatch")

archive = read_json("data/archive.json")
if archive:
    animation_paths = [
        archive.get("archive", {}).get("coverAnimation"),
        archive.get("archive", {}).get("caseBannerAnimation"),
        *(record.get("animation") for record in archive.get("cases", [])),
        *(record.get("animation") for record in archive.get("subjects", [])),
        *(record.get("animation") for record in archive.get("anomalies", [])),
    ]
    manifest_paths = {asset["path"] for asset in (manifest or {}).get("assets", [])}
    for animation in filter(None, animation_paths):
        if animation not in manifest_paths:
            errors.append(f"archive.json: animation is not in the asset manifest: {animation}")
        if not (ROOT / animation).is_file():
            errors.append(f"archive.json: missing animation {animation}")

    subjects = {record["id"]: record for record in archive.get("subjects", [])}
    evidence = {record["id"]: record for record in archive.get("evidence", [])}
    cases = {record["id"]: record for record in archive.get("cases", [])}
    anomalies = {record["id"]: record for record in archive.get("anomalies", [])}
    locations = {record["id"]: record for record in archive.get("locations", [])}
    location_categories = {record["id"]: record for record in archive.get("locationCategories", [])}

    expected_anomaly_ids = {
        "CONFIG-ANOMALY-001", "CONFIG-ANOMALY-002", "CONFIG-ANOMALY-003",
        "CONFIG-ANOMALY-004", "CONFIG-ANOMALY-005", "CONFIG-ANOMALY-006",
        "CONFIG-ANOMALY-007"
    }
    if set(anomalies) != expected_anomaly_ids:
        errors.append("archive.json: unexpected anomaly record set")

    expected_cases = {"CONFIG-CASE-001", "CONFIG-CASE-002"}
    if set(cases) != expected_cases:
        errors.append("archive.json: unexpected investigative case record set")

    expected_location_ids = {
        "LOCATION-MERIDIAN-WALK", "LOCATION-BRIDGEWAY", "LOCATION-ALDER-CASCADE",
        "LOCATION-ALDERLINE", "LOCATION-ALDERBRIDGE-BUS-NETWORK",
        "LOCATION-EXCHANGE-DISTRICT", "LOCATION-ALDERBRIDGE-RESTAURANTS",
        "LOCATION-VOTIVE-COMMONS", "LOCATION-GLASSWARD", "LOCATION-ALDERBRIDGE-THEATER",
        "LOCATION-SOUTH-VALE", "LOCATION-CREATOR-HOUSING", "LOCATION-CROWN-CENTER",
        "LOCATION-NORTHBRIDGE-TECHNOLOGY-CORRIDOR", "LOCATION-RAVEN-QUARTER"
    }
    if set(locations) != expected_location_ids:
        errors.append("archive.json: unexpected location record set")

    atlases = {record["id"]: record for record in archive.get("atlas", [])}
    expected_atlas_ids = {
        "ATLAS-ALDERBRIDGE-CITY-TRANSIT-MAP",
        "ATLAS-GLASSWARD-DISTRICT-MAP"
    }
    if set(atlases) != expected_atlas_ids:
        errors.append("archive.json: unexpected public atlas reference set")

    for record in subjects.values():
        if record.get("id") == "INC-ALDERLINE" or record.get("name") == "The Alderline Incident":
            errors.append("public archive: unestablished Alderline Incident record is present")

    hex_collective = subjects.get("ORG-HEX-COLLECTIVE")
    if not hex_collective or hex_collective.get("kind") != "collective":
        errors.append("ORG-HEX-COLLECTIVE: expected collective classification")

    radiant_path = subjects.get("ORG-RADIANT-PATH")
    if not radiant_path or radiant_path.get("kind") != "organization":
        errors.append("ORG-RADIANT-PATH: expected organization classification")
    congregation = subjects.get("ORG-CONGREGATION-OF-THE-UNVEILED")
    if not congregation or congregation.get("kind") != "organization":
        errors.append("ORG-CONGREGATION-OF-THE-UNVEILED: expected organization classification")
    if congregation:
        leader_portrait = congregation.get("leaderPortrait")
        if not leader_portrait or not (ROOT / leader_portrait).is_file():
            errors.append(f"ORG-CONGREGATION-OF-THE-UNVEILED: missing Everest portrait {leader_portrait}")
    maddox = subjects.get("PERSON-MADDOX-BENTLEY")
    if not maddox or maddox.get("kind") != "person":
        errors.append("PERSON-MADDOX-BENTLEY: expected person classification")
    kaiden = subjects.get("PERSON-KAIDEN-MATEO")
    if not kaiden or kaiden.get("kind") != "person":
        errors.append("PERSON-KAIDEN-MATEO: expected person classification")
    if maddox and "PERSON-KAIDEN-MATEO" not in maddox.get("relatedIds", []):
        errors.append("PERSON-MADDOX-BENTLEY: missing Kaiden reciprocal relation")
    if kaiden and "PERSON-MADDOX-BENTLEY" not in kaiden.get("relatedIds", []):
        errors.append("PERSON-KAIDEN-MATEO: missing Maddox reciprocal relation")

    quentin = subjects.get("SUBJECT-QUENTIN-MONROE")
    moth = subjects.get("SUBJECT-MOTH")
    cameron = subjects.get("SUBJECT-CAMERON-LINDELL")
    sebastian = subjects.get("SUBJECT-SEBASTIAN-SOLENNE")
    if quentin:
        if "SUBJECT-CAMERON-LINDELL" not in quentin.get("relatedIds", []) or "SUBJECT-MOTH" not in quentin.get("relatedIds", []):
            errors.append("SUBJECT-QUENTIN-MONROE: missing approved character relations")
    if moth:
        if "SUBJECT-CAMERON-LINDELL" not in moth.get("relatedIds", []) or "SUBJECT-QUENTIN-MONROE" not in moth.get("relatedIds", []):
            errors.append("SUBJECT-MOTH: missing approved character relations")
    if cameron:
        if "SUBJECT-QUENTIN-MONROE" not in cameron.get("relatedIds", []) or "SUBJECT-MOTH" not in cameron.get("relatedIds", []):
            errors.append("SUBJECT-CAMERON-LINDELL: missing approved character relations")
    if sebastian and "ORG-RADIANT-PATH" not in sebastian.get("relatedIds", []):
        errors.append("SUBJECT-SEBASTIAN-SOLENNE: missing Radiant Path relation")

    for anomaly in anomalies.values():
        portrait = anomaly.get("portrait")
        if portrait and not (ROOT / portrait).is_file():
            errors.append(f"{anomaly['id']}: missing anomaly portrait {portrait}")
        thumbnail = anomaly.get("mainThumbnail")
        if thumbnail and not (ROOT / thumbnail).is_file():
            errors.append(f"{anomaly['id']}: missing anomaly thumbnail {thumbnail}")
        if anomaly.get("subjectId") and anomaly["subjectId"] not in subjects:
            errors.append(f"{anomaly['id']}: unknown subject {anomaly['subjectId']}")
        for subject_id in anomaly.get("subjectIds", []):
            if subject_id not in subjects:
                errors.append(f"{anomaly['id']}: unknown subject {subject_id}")
        for location_id in anomaly.get("relatedLocationIds", []):
            if location_id not in locations:
                errors.append(f"{anomaly['id']}: unknown related location {location_id}")
        for case_id in anomaly.get("relatedCaseIds", []):
            if case_id not in cases:
                errors.append(f"{anomaly['id']}: unknown related case {case_id}")
        for related_anomaly_id in anomaly.get("relatedAnomalyIds", []):
            if related_anomaly_id not in anomalies:
                errors.append(f"{anomaly['id']}: unknown related anomaly {related_anomaly_id}")
        for org_id in anomaly.get("relatedOrganizationIds", []):
            if org_id not in subjects:
                errors.append(f"{anomaly['id']}: unknown related organization {org_id}")
        for illustration in anomaly.get("illustrations", []):
            asset = illustration.get("asset")
            if not asset or not (ROOT / asset).is_file():
                errors.append(f"{anomaly['id']}: missing anomaly illustration {asset}")

    for case_record in cases.values():
        artwork = case_record.get("artwork")
        if not artwork or not (ROOT / artwork).is_file():
            errors.append(f"{case_record['id']}: missing case artwork {artwork}")
        for subject_id in case_record.get("primarySubjectIds", []) + case_record.get("relatedSubjectIds", []):
            if subject_id not in subjects:
                errors.append(f"{case_record['id']}: unknown subject {subject_id}")
        for evidence_id in case_record.get("evidenceIds", []):
            if evidence_id not in evidence:
                errors.append(f"{case_record['id']}: unknown evidence {evidence_id}")
        for related_case_id in case_record.get("relatedCaseIds", []):
            if related_case_id not in cases:
                errors.append(f"{case_record['id']}: unknown related case {related_case_id}")

    for location in locations.values():
        artwork = location.get("artwork")
        if not artwork or not (ROOT / artwork).is_file():
            errors.append(f"{location['id']}: missing location artwork {artwork}")
        category = location.get("category")
        if category and category not in location_categories:
            errors.append(f"{location['id']}: unknown location category {category}")
        for related_id in location.get("relatedIds", []):
            if related_id not in locations:
                errors.append(f"{location['id']}: unknown related location {related_id}")
        for related_record in location.get("relatedRecords", []):
            related_id = related_record.get("id") if isinstance(related_record, dict) else None
            if related_id and related_id not in subjects:
                errors.append(f"{location['id']}: unknown related dossier {related_id}")

    for atlas in atlases.values():
        artwork = atlas.get("artwork")
        if not artwork or not (ROOT / artwork).is_file():
            errors.append(f"{atlas['id']}: missing atlas artwork {artwork}")
        if atlas.get("category") != "atlas":
            errors.append(f"{atlas['id']}: expected atlas category")
        for related_id in atlas.get("relatedIds", []):
            if related_id not in locations:
                errors.append(f"{atlas['id']}: unknown related location {related_id}")

    for record in subjects.values():
        portrait = record.get("portrait")
        if portrait and not (ROOT / portrait).is_file():
            errors.append(f"{record['id']}: missing portrait {portrait}")
        founder_id = record.get("founderId")
        if founder_id and founder_id not in subjects:
            errors.append(f"{record['id']}: unknown founder {founder_id}")
        for related_id in record.get("relatedIds", []):
            if related_id not in subjects:
                errors.append(f"{record['id']}: unknown related subject {related_id}")
        for related_record in record.get("relatedRecords", []):
            related_id = related_record.get("id") if isinstance(related_record, dict) else None
            if related_id and related_id not in subjects:
                errors.append(f"{record['id']}: unknown related record {related_id}")
        for evidence_id in record.get("evidenceIds", []):
            if evidence_id not in evidence:
                errors.append(f"{record['id']}: unknown evidence {evidence_id}")

    for record in evidence.values():
        asset = record.get("asset")
        if not asset or not (ROOT / asset).is_file():
            errors.append(f"{record['id']}: missing evidence asset {asset}")
        for subject_id in record.get("subjectIds", []):
            if subject_id not in subjects:
                errors.append(f"{record['id']}: unknown subject {subject_id}")
        for incident_id in record.get("incidentIds", []):
            if incident_id not in subjects:
                errors.append(f"{record['id']}: unknown incident subject {incident_id}")

html = (ROOT / "index.html").read_text(encoding="utf-8")
for relative_path in re.findall(r'(?:src|href)="([^"]+)"', html):
    if relative_path.startswith(("http://", "https://", "#", "mailto:", "tel:")):
        continue
    local_path = urlsplit(relative_path).path
    if local_path and not (ROOT / local_path).is_file():
        errors.append(f"index.html: missing relative reference {relative_path}")

app_js = (ROOT / "js/app.js").read_text(encoding="utf-8")
if "https://telegram.org/js/telegram-web-app.js" not in html:
    errors.append("index.html: Telegram WebApp bridge script is missing")

required_routes = [
    '"timeline"',
    '"dossiers"',
    '"organizations"',
    '"dossier"',
    '"case"',
    '"anomaly"',
    '"location"',
    '"atlas"',
    '"cases"',
    '"evidence"',
    '"connections"',
    '"anomalies"',
    '"locations"',
]
for route in required_routes:
    if route not in app_js:
        errors.append(f"js/app.js: missing route implementation {route}")

required_telegram_hooks = [
    "telegram.ready();",
    "telegram.expand();",
    "BackButton",
    "themeChanged",
    "viewportChanged",
    "tgWebApp[A-Za-z0-9_]*=",
]
for hook in required_telegram_hooks:
    if hook not in app_js:
        errors.append(f"js/app.js: missing Telegram hook {hook}")

if errors:
    print("Release validation failed:")
    for error in errors:
        print(f"- {error}")
    raise SystemExit(1)

print("Release validation passed")
