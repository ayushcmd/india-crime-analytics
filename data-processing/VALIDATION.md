# Offline dataset validation

This is a staging validator, not a scraper or production importer. Acquire original tables from official sources and manually transcribe/normalize counts first. Store each original table's bytes locally alongside the manifest (do not commit copyrighted or restricted source files without permission).

Manifest JSON requires `datasetVersion` and `sources`. Each source has `id,url,file,sha256,publicationDate,reportYear,table,measure,unit,geographyVintage,classification,expectedTotal`. Unit currently supports only `registered_cases`. Expected total must be independently transcribed from the relevant comparable source table, not calculated from the normalized CSV. Population, when provided, also needs `populationSourceUrl` and `populationDefinition`.

CSV header: `sourceId,state,stateCode,year,category,count,population`.

Run from repo root:
```sh
python data-processing/validate_dataset.py /path/manifest.json /path/normalized.csv /path/staged-new.json
cd data-processing && python -m unittest test_validate_dataset.py
```

The CLI checks source archive SHA-256, metadata, canonical keys, numeric values and per-table totals; refuses missing/suppressed counts until manually reconciled and refuses to overwrite output. Staging output is deterministic and explicitly unverified. Passing checks does NOT authenticate a URL or prove the table was correctly transcribed; independent review is required. Do not load this JSON into production directly. Official dataset acquisition, population verification, production import, snapshot freshness UI and approval/rollback remain #4/#19.
