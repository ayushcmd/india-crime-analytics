import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from validate_dataset import validate

class ValidationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        raw = b"synthetic test fixture, not official data\n"
        (self.root/"raw.txt").write_bytes(raw)
        self.manifest = {"datasetVersion":"test-1","sources":[{"id":"t","url":"https://example.invalid/table","file":"raw.txt",
            "sha256":hashlib.sha256(raw).hexdigest(),"publicationDate":"2025-01-01","reportYear":2024,
            "table":"test table","measure":"theft","unit":"registered_cases","geographyVintage":"2024",
            "classification":"test","expectedTotal":12}]}
        self.header = "sourceId,state,stateCode,year,category,count,population\n"
        self.normalized = self.header+"t,Bihar,BR,2024,Theft,12,\n"
    def tearDown(self):
        self.tmp.cleanup()
    def run_validation(self):
        m,c=self.root/"manifest.json",self.root/"rows.csv"
        m.write_text(json.dumps(self.manifest),encoding="utf-8")
        c.write_text(self.normalized,encoding="utf-8")
        return validate(m,c)
    def test_reconciles_and_is_deterministic(self):
        result=self.run_validation()
        self.assertEqual(result,self.run_validation())
        self.assertEqual(result["recordCount"],1)
        self.assertEqual(result["sourceTotals"],{"t":12})
        self.assertEqual(result["records"][0]["dataKind"],"unverified")
    def test_checksum_mismatch(self):
        (self.root/"raw.txt").write_text("changed")
        with self.assertRaisesRegex(ValueError,"checksum"):
            self.run_validation()
    def test_total_mismatch(self):
        self.manifest["sources"][0]["expectedTotal"]=13
        with self.assertRaisesRegex(ValueError,"total mismatch"):
            self.run_validation()
    def test_duplicate(self):
        self.normalized += "t,Bihar,BR,2024,Theft,0,\n"
        with self.assertRaisesRegex(ValueError,"Duplicate"):
            self.run_validation()
    def test_missing_not_zero(self):
        self.manifest["sources"][0]["expectedTotal"]=0
        self.normalized=self.header+"t,Bihar,BR,2024,Theft,,\n"
        with self.assertRaisesRegex(ValueError,"Missing counts"):
            self.run_validation()
    def test_denominator_provenance(self):
        self.normalized=self.header+"t,Bihar,BR,2024,Theft,12,100\n"
        with self.assertRaisesRegex(ValueError,"Population requires"):
            self.run_validation()

if __name__=="__main__":
    unittest.main()
