"""Offline validation/reconciliation of normalized crime tables. No DB or network writes."""
import argparse
import csv
import hashlib
import json
import re
from collections import defaultdict
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

REQUIRED = ("id", "url", "file", "sha256", "publicationDate", "reportYear", "table",
            "measure", "unit", "geographyVintage", "classification", "expectedTotal")
COLS = {"sourceId", "state", "stateCode", "year", "category", "count", "population"}

def fail(message):
    raise ValueError(message)

def nonblank(value):
    return isinstance(value, str) and bool(value.strip())

def https_url(value):
    p = urlparse(value) if isinstance(value, str) else None
    return bool(p and p.scheme == "https" and p.hostname and not p.username and not p.password)

def natural(value, label, allow_missing=False):
    if allow_missing and value == "":
        return None
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]+", value):
        fail(f"Invalid {label}")
    number = int(value)
    if number > 9007199254740991:
        fail(f"{label} exceeds JavaScript safe integer range")
    return number

def local_path(root, name):
    if not nonblank(name) or Path(name).is_absolute():
        fail("Archive file must be relative to manifest")
    target = (root / name).resolve()
    if not target.is_relative_to(root.resolve()) or not target.is_file():
        fail("Source archive missing or outside manifest directory")
    return target

def validate(manifest_path, csv_path):
    manifest_path, csv_path = Path(manifest_path), Path(csv_path)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if not isinstance(manifest, dict) or not nonblank(manifest.get("datasetVersion")):
        fail("datasetVersion required")
    if not isinstance(manifest.get("sources"), list) or not manifest["sources"]:
        fail("At least one source table required")
    sources = {}
    for src in manifest["sources"]:
        if not isinstance(src, dict) or any(k not in src for k in REQUIRED):
            fail("Incomplete source metadata")
        if any(not nonblank(src[k]) for k in REQUIRED if k not in ("reportYear", "expectedTotal")):
            fail("Blank source metadata")
        sid = src["id"]
        if sid in sources:
            fail("Duplicate source ID")
        if not https_url(src["url"]) or not re.fullmatch(r"[0-9a-f]{64}", src["sha256"]):
            fail("Invalid source URL or SHA-256")
        year = src["reportYear"]
        if type(year) is not int or not 1900 <= year <= 2100:
            fail("Invalid report year")
        if date.fromisoformat(src["publicationDate"]).year < year:
            fail("Publication predates report year")
        if type(src["expectedTotal"]) is not int or not 0 <= src["expectedTotal"] <= 9007199254740991:
            fail("Invalid source total")
        if src["unit"] != "registered_cases":
            fail("Only registered case counts are supported by this import contract")
        original = local_path(manifest_path.parent, src["file"])
        if hashlib.sha256(original.read_bytes()).hexdigest() != src["sha256"]:
            fail(f"Source checksum mismatch: {sid}")
        sources[sid] = src
    totals, missing, present, keys, rows = defaultdict(int), defaultdict(int), defaultdict(int), set(), []
    with csv_path.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if len(reader.fieldnames or []) != len(COLS) or set(reader.fieldnames or []) != COLS:
            fail("CSV columns must exactly match the normalized contract")
        for row in reader:
            if None in row or any(v is None for v in row.values()):
                fail("Malformed CSV row")
            src = sources.get(row["sourceId"])
            if not src:
                fail("Unknown source ID")
            if not all(nonblank(row[k]) for k in ("state", "stateCode", "category")):
                fail("Missing geography or category")
            year = natural(row["year"], "year")
            if year != src["reportYear"]:
                fail("Record year does not match source year")
            count = natural(row["count"], "count", allow_missing=True)
            population = natural(row["population"], "population", allow_missing=True)
            if population is not None and (population == 0 or not https_url(src.get("populationSourceUrl")) or not nonblank(src.get("populationDefinition"))):
                fail("Population requires positive value, source URL and denominator definition")
            key = (row["stateCode"].strip(), year, row["category"].strip(), src["measure"], src["classification"], src["geographyVintage"])
            if key in keys:
                fail("Duplicate canonical record key")
            keys.add(key)
            sid = src["id"]
            present[sid] += 1
            if count is None:
                missing[sid] += 1
            else:
                totals[sid] += count
            rows.append({"state":row["state"].strip(),"stateCode":key[0],"year":year,"category":key[2],
                         "count":count,"population":population,"sourceId":sid,"measure":src["measure"],
                         "classification":src["classification"],"geographyVintage":src["geographyVintage"],
                         "datasetVersion":manifest["datasetVersion"],"dataKind":"unverified"})
    if not rows:
        fail("Empty normalized dataset")
    for sid, src in sources.items():
        if not present[sid] or totals[sid] != src["expectedTotal"]:
            fail(f"Source total mismatch or absent records: {sid}")
        if missing[sid]:
            fail(f"Missing counts cannot be reconciled: {sid}; review source suppression manually")
    rows.sort(key=lambda r:(r["year"],r["stateCode"],r["category"],r["measure"],r["classification"],r["geographyVintage"]))
    return {"datasetVersion":manifest["datasetVersion"],"status":"reconciled-inputs-not-independently-verified",
            "sources":[sources[s] for s in sorted(sources)],"normalizedSha256":hashlib.sha256(csv_path.read_bytes()).hexdigest(),
            "recordCount":len(rows),"sourceTotals":dict(sorted(totals.items())),"records":rows}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("manifest",type=Path)
    p.add_argument("normalized_csv",type=Path)
    p.add_argument("output",type=Path,help="New staging JSON file; never overwrite an existing file")
    args=p.parse_args()
    result=validate(args.manifest,args.normalized_csv)
    with args.output.open("x",encoding="utf-8") as out:
        json.dump(result,out,indent=2,ensure_ascii=False,sort_keys=True)
        out.write("\n")
    print(f"Validated {result['recordCount']} records. Independent source review still required.")

if __name__ == "__main__":
    main()
