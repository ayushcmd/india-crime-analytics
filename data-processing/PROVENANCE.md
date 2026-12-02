# Verified dataset replacement — issue #4

## Inventory
- `backend/src/seedData.js`: synthetic model-generated records; not NCRB.
- `data-processing/scraper.py`: sample data, not an official scraper.
- `backend/data/seedData.json`: existing artifact; source and reconciliation unverified.
- `frontend/src/data/dashboard-snapshot.json`: API capture; underlying original sources unverified.
- Production database: not inspected; do not assume it is synthetic or verified.

## Candidate official sources
- https://www.ncrb.gov.in/
- https://data.gov.in/ministrydepartment/National%20Crime%20Records%20Bureau%20%28NCRB%29

## Import contract
For each source table retain original bytes, SHA-256, source resource URL, publication date (not guessed), report year, table/page identifier, units, measure and geographic boundary vintage. Keep missing values distinct from zero; do not combine totals with their components. Record population source and denominator definition separately if rates are calculated. Preserve IPC/BNS classification differences.

## Migration checklist
- [ ] Inventory deployed records and snapshot with a read-only export.
- [ ] Obtain official source tables for every supported category/year; do not add 2025 unless officially sourced.
- [ ] Preserve source files and validate schema, keys, measures and checksums.
- [ ] Reconcile each table against published totals, documenting differences and suppressed/missing values.
- [ ] Review geographic coverage and classification changes; keep incompatible series separate.
- [ ] Load into a separate staging database and compare API responses and exports to source.
- [ ] Back up production, obtain maintainer approval for switching data version, and document rollback.
- [ ] Rebuild the bundled snapshot from verified records; invalidate unverified cached responses.
- [ ] Update UI labels only after independent verification. Publish source citations and dataset version.

This PR provides transparent warnings only. It does not import records, modify the live database, or establish any year as verified. Do not close #4 until the migration and reconciliation are complete.
