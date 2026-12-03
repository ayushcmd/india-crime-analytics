import json
import tempfile
import unittest
from pathlib import Path
from reference_inventory import DATA, LOCK, build_inventory, git_blob_sha

class InventoryTests(unittest.TestCase):
    def test_reproducible_inventory(self):
        first = build_inventory()
        self.assertEqual(first, build_inventory())
        self.assertEqual(first["recordCount"], 612)
        self.assertEqual([s["recordCount"] for s in first["sources"]], [108,324,180])
        self.assertIsNone(first["productionImportedAt"])
        self.assertFalse(first["sourceArchivesVerified"])
        self.assertTrue(all(len(s["normalizedSha256"]) == 64 for s in first["sources"]))

    def test_unreviewed_revision_and_invalid_count(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            lock = json.loads(LOCK.read_text())
            for spec in lock["sources"]:
                (root / spec["file"]).write_bytes((DATA / spec["file"]).read_bytes())
            file = root / lock["sources"][0]["file"]
            file.write_bytes(file.read_bytes()+b" ")
            with self.assertRaisesRegex(ValueError, "Unreviewed reference revision"):
                build_inventory(root, LOCK)
            data = json.loads(file.read_text())
            data["states"][0]["counts"][0] = -1
            raw = json.dumps(data).encode()
            file.write_bytes(raw)
            lock["sources"][0]["gitBlobSha1"] = git_blob_sha(raw)
            modified = root / "lock.json"
            modified.write_text(json.dumps(lock))
            with self.assertRaisesRegex(ValueError, "Invalid count array"):
                build_inventory(root, modified)
