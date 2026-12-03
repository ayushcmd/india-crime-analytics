"""Reproduce a normalized inventory of the exact bundled source transcriptions.

No network access, no database connection, no inferred missing values.
The lock identifies Git blob bytes, not the original parliamentary PDFs.
"""
import argparse
import hashlib
import json
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "frontend" / "src" / "data"
LOCK = Path(__file__).with_name("reference-lock.json")

def require(condition, message):
    if not condition:
        raise ValueError(message)

def git_blob_sha(raw):
    return hashlib.sha1(b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw).hexdigest()

def integer(value):
    return type(value) is int and 0 <= value <= 9007199254740991

def array(value, length):
    return isinstance(value, list) and len(value) == length and all(integer(x) for x in value)

def build_inventory(data_dir=DATA, lock_path=LOCK):
    lock = json.loads(lock_path.read_text(encoding="utf-8"))
    require(lock["schemaVersion"] == 1, "Unknown reference lock schema")
    sources, records, overlap, coverage = [], [], {}, None
    for spec in lock["sources"]:
        name = spec["file"]
        require(name in ("official-ipc-bns.json", "official-ipc-sll.json", "official-cybercrime.json"), "Unexpected source file")
        raw = (data_dir / name).read_bytes()
        require(git_blob_sha(raw) == spec["gitBlobSha1"], f"Unreviewed reference revision: {name}")
        data = json.loads(raw)
        years = spec["years"]
        require(data["years"] == years and all(type(y) is int for y in years), "Reporting years differ")
        require(data.get("version", spec["version"]) == spec["version"], "Version differs")
        source = data["source"]
        url = urlparse(source["url"])
        require(url.scheme == "https" and url.hostname and not url.username and not url.password, "Invalid source URL")
        require(source["unit"] == "cases" and all(isinstance(source.get(k), str) and source[k].strip() for k in ("publisher", "reference", "measure")), "Incomplete source metadata")
        require(date.fromisoformat(source["published"]).year >= max(years), "Publication predates reporting year")
        states = data["states"]
        names = [r["name"] for r in states]
        require(len(names) == 36 and len(set(names)) == 36 and all(isinstance(n, str) and n.strip() == n and n for n in names), "Invalid jurisdiction coverage")
        if coverage is None:
            coverage = set(names)
        require(set(names) == coverage, "Jurisdiction set differs")
        digest = hashlib.sha256(raw).hexdigest()
        start = len(records)
        for field, expected in spec["measures"].items():
            def values(key):
                return data[key] if field == "counts" else data[key][field]
            n = len(years)
            require(values("national") == expected and array(expected, n), "National total differs")
            require(array(values("stateTotals"), n) and array(values("utTotals"), n), "Invalid subtotals")
            for r in states:
                require(array(r[field], n), "Invalid count array")
                for i, year in enumerate(years):
                    count = r[field][i]
                    measure = ("cognizable-ipc-bns" if field in ("ipc", "counts") and name != "official-cybercrime.json" else "registered-cybercrime" if name == "official-cybercrime.json" else "cognizable-sll" if field == "sll" else "cognizable-ipc-sll-combined")
                    if measure == "cognizable-ipc-bns":
                        key = (r["name"], year)
                        require(overlap.setdefault(key, count) == count, "Overlapping IPC editions disagree")
                    records.append({"state":r["name"],"year":year,"measure":measure,"count":count,"datasetVersion":spec["version"],"sourceUrl":source["url"],"sourcePublished":source["published"],"sourceReference":source["reference"],"unit":"cases","population":None,"crimeRate":None})
            for i in range(n):
                require(sum(r[field][i] for r in states[:28]) == values("stateTotals")[i], "State subtotal differs")
                require(sum(r[field][i] for r in states[28:]) == values("utTotals")[i], "UT subtotal differs")
                require(sum(r[field][i] for r in states) == expected[i], "National reconciliation failed")
        if name == "official-ipc-sll.json":
            require(all(r["ipc"][i]+r["sll"][i] == r["combined"][i] for r in states for i in range(len(years))), "IPC/SLL identity differs")
        sources.append({"file":name,"datasetVersion":spec["version"],"reportingYears":years,"publicationDate":source["published"],"sourceUrl":source["url"],"sourceReference":source["reference"],"normalizedSha256":digest,"gitBlobSha1":spec["gitBlobSha1"],"recordCount":len(records)-start})
    keys = [(r["state"],r["year"],r["measure"],r["datasetVersion"]) for r in records]
    require(len(keys) == len(set(keys)), "Duplicate canonical record")
    records.sort(key=lambda r:(r["datasetVersion"],r["measure"],r["year"],r["state"]))
    return {"schemaVersion":1,"status":"reconciled-bundled-references-not-production-import","productionImportedAt":None,"sourceArchivesVerified":False,"sources":sources,"recordCount":len(records),"records":records}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    inventory = build_inventory()
    with args.output.open("x", encoding="utf-8") as stream:
        json.dump(inventory, stream, ensure_ascii=False, sort_keys=True, indent=2)
        stream.write("\n")
    print(f"Reconciled {inventory['recordCount']} source/measure/year rows. No production import performed.")

if __name__ == "__main__":
    main()
