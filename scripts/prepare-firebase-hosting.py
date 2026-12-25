import hashlib
import json
import shutil
from pathlib import Path, PurePosixPath


ROOT = Path(__file__).resolve().parents[1]
OUTPUT_NAME = ".firebase-hosting"
MARKER = ".configuration-hosting-output"
CORE_FILES = ("index.html", "css/styles.css", "js/app.js", "data/archive.json")


def prepare_site(root):
    root = root.resolve()
    output = root / OUTPUT_NAME
    manifest = json.loads((root / "asset-manifest.json").read_text(encoding="utf-8"))
    assets = manifest["assets"]
    if not isinstance(assets, list) or not assets:
        raise ValueError("The asset manifest must contain approved assets.")

    files = list(CORE_FILES)
    for asset in assets:
        name = asset["path"]
        path = PurePosixPath(name)
        if (
            "\\" in name
            or ":" in name
            or path.is_absolute()
            or ".." in path.parts
            or not path.parts
            or path.as_posix() != name
            or path.parts[0] != "assets"
            or not name.endswith((".png", ".webp", ".optimized.mp4"))
        ):
            raise ValueError(f"Unapproved asset path: {name}")
        source = root.joinpath(*path.parts)
        if any(root.joinpath(*path.parts[:i]).is_symlink() for i in range(1, len(path.parts) + 1)):
            raise ValueError(f"Symbolic links are not allowed in asset paths: {name}")
        data = source.read_bytes()
        if len(data) != asset["bytes"] or hashlib.sha256(data).hexdigest().upper() != asset["sha256"].upper():
            raise ValueError(f"Asset does not match the approved manifest: {name}")
        files.append(name)

    if len(files) != len(set(files)):
        raise ValueError("Duplicate public file paths are not allowed.")
    for name in CORE_FILES:
        parts = PurePosixPath(name).parts
        if any(root.joinpath(*parts[:i]).is_symlink() for i in range(1, len(parts) + 1)):
            raise ValueError(f"Symbolic links are not allowed in application paths: {name}")
        if not (root / name).is_file():
            raise FileNotFoundError(f"Missing application file: {name}")

    if output.is_symlink():
        raise ValueError(f"Refusing to replace symbolic link: {output}")
    if output.exists():
        marker = output / MARKER
        if not marker.is_file() or marker.is_symlink() or marker.read_text(encoding="utf-8") != OUTPUT_NAME:
            raise ValueError(f"Refusing to replace unrecognized directory: {output}")
        shutil.rmtree(output)

    output.mkdir()
    (output / MARKER).write_text(OUTPUT_NAME, encoding="utf-8")
    total = 0
    for name in files:
        source = root / name
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        total += target.stat().st_size
    print(f"Prepared {len(files)} public files ({total} bytes) in {output}")


if __name__ == "__main__":
    prepare_site(ROOT)
