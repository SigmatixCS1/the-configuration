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
    subjects = {record["id"]: record for record in archive.get("subjects", [])}
    evidence = {record["id"]: record for record in archive.get("evidence", [])}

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
    '"dossier"',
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
