# Production data migration gate

This PR does not replace the live dataset. It provides an immutable, local-only staging path for the separately published IPC/BNS and cybercrime references. Their categories overlap; never sum them. No rates or population values are inferred.

From backend: `node src/scripts/stageReferences.js` validates three reference files and five separate source/measure collections and prints row counts, SHA-256 and collection names, without connecting. Explicit `--apply` only permits `mongodb://127.0.0.1:27017/crime-data-verified-staging` outside production. Each reference gets its own content-addressed collection, unique canonical index and manifest. Existing versions are not overwritten. A repeat import checks full row contents. A failed manifest write after rename can leave an unregistered collection; inspect manually, do not delete or overwrite automatically. This is intentionally not a production importer.

## Local rollback rehearsal

The disposable MongoDB integration test stages 612 source/measure/year rows (including overlapping editions and combined measures, not unique incidents). It rehearses an atomic compare-and-swap pointer change between two IPC reference editions, rejects stale revisions and other measures, and rolls back to the prior collection without deleting either version. This pointer is explicitly local and not consumed by the public API. It does not prove a production backup can be restored. The 2021–2023 IPC/SLL file is reconciled with the 2022–2024 IPC/BNS reference; original source archive bytes are still unavailable. SHA-256 is for bundled JSON, not original PDF.

## Maintainer release gate
1. Inventory the actual deployed DB read-only with a least-privilege credential; record database/collection versions, row counts and provenance.
2. Independently compare the original government table images and transcriptions, retain raw files/checksums and identify missing categories/years. Reconcile counts and population definitions.
3. Stage and verify each measure separately. Do not mix totals with overlapping subcategories.
4. Back up the existing production database using the host's supported snapshot/backup tool. Test restoring that backup to an isolated database. Record snapshot ID and recovery procedure without committing credentials.
5. Design an explicit API dataset-version selection contract and migration review. The legacy API currently assumes one collection and cannot safely expose multiple overlapping reference measures.
6. With maintainer approval, deploy a reviewed version switch in staging, validate all endpoints and UI, then switch production. Retain old data and revert the version pointer if checks fail.
7. Rebuild static snapshots and offline cache version after the verified switch.

No production connection, backup, restoration or schema/index migration was attempted by this PR. Keep #4, #5, #16 and #19 open until these requirements are satisfied.

## Canonical key and validation gate
New local reference collections use strict MongoDB schema validation for exact measure/version/source, supported jurisdiction and year, nonnegative integer counts and explicit null population/rate; the compound unique index rejects duplicate `(state, year, measure, datasetVersion)` values. CI inserts invalid and duplicate rows into disposable staging and verifies valid records remain unchanged. Existing local versions are not altered automatically. The legacy `auditCrimeKeys.js` reports duplicate group totals, excess rows and incomplete keys using raw read-only collection access (no model/index creation). A credential with read-only permissions is required for a production audit. Geography aliases, unknown measure/version and duplicates must be reconciled before a production index is approved. No production index or migration is applied.
