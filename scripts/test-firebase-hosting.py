import hashlib
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path


spec = importlib.util.spec_from_file_location(
    "prepare_firebase_hosting", Path(__file__).with_name("prepare-firebase-hosting.py")
)
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)


class PrepareFirebaseHostingTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        for name in prepare.CORE_FILES:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(name, encoding="utf-8")
        self.asset = self.root / "assets" / "approved.png"
        self.asset.parent.mkdir()
        self.asset.write_bytes(b"approved image")
        self.manifest = {
            "assets": [{
                "path": "assets/approved.png",
                "bytes": self.asset.stat().st_size,
                "sha256": hashlib.sha256(self.asset.read_bytes()).hexdigest(),
            }]
        }
        self.write_manifest()

    def write_manifest(self):
        (self.root / "asset-manifest.json").write_text(json.dumps(self.manifest), encoding="utf-8")

    def test_only_approved_files_are_published_and_stale_files_are_removed(self):
        (self.root / ".env").write_text("private", encoding="utf-8")
        (self.asset.parent / "source.mp4").write_bytes(b"private source")
        prepare.prepare_site(self.root)
        output = self.root / prepare.OUTPUT_NAME
        (output / "stale.txt").write_text("stale", encoding="utf-8")
        prepare.prepare_site(self.root)
        published = {p.relative_to(output).as_posix() for p in output.rglob("*") if p.is_file()}
        self.assertEqual(published, {*prepare.CORE_FILES, "assets/approved.png", prepare.MARKER})

    def test_rejects_unapproved_or_modified_assets(self):
        for path in ("assets/source.mp4", "../private.png", "assets/C:/private.png"):
            self.manifest["assets"][0]["path"] = path
            self.write_manifest()
            with self.assertRaises(ValueError):
                prepare.prepare_site(self.root)
        self.manifest["assets"][0]["path"] = "assets/approved.png"
        self.write_manifest()
        self.asset.write_bytes(b"modified")
        with self.assertRaises(ValueError):
            prepare.prepare_site(self.root)

    def test_does_not_replace_unrecognized_output_directory(self):
        output = self.root / prepare.OUTPUT_NAME
        output.mkdir()
        untouched = output / "user-file.txt"
        untouched.write_text("keep", encoding="utf-8")
        with self.assertRaises(ValueError):
            prepare.prepare_site(self.root)
        self.assertEqual(untouched.read_text(encoding="utf-8"), "keep")


if __name__ == "__main__":
    unittest.main()
