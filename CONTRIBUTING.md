# Contributing

Thank you for helping improve India Crime Intelligence. Data correctness, transparent methodology and reproducible changes are priorities.

## Before starting

Review the [README](README.md), [methodology](docs/METHODOLOGY.md), [source inventory](docs/SOURCE_INVENTORY.md) and [open issues](https://github.com/ayushcmd/india-crime-analytics/issues?q=is%3Aissue+is%3Aopen). For substantial changes, discuss scope in an existing relevant issue or a concise proposal before implementation. Avoid duplicate issues and broad unrelated rewrites.

## Workflow

1. Fork the repository or create a scoped branch from `master`.
2. Follow the local setup in the README. Use only local/disposable databases and synthetic test fixtures.
3. Make a focused change with tests; retain source references, canonical IDs and explicit missing-data behavior.
4. Run frontend unit tests, typecheck and production build; backend tests; and Python validation where applicable.
5. Open a PR with the motivation, affected scopes, test evidence, screenshots for UI changes and any limitations.
6. Address review and wait for required checks. Maintainer review and manual merge are required; do not publish releases or alter production data in a PR.

## Data contributions

Preserve the original source URL, publication date, table/page, reporting years, measure, unit, source bytes and checksums where available. Reconcile state/UT and national totals independently. Never fill missing values with zero, combine overlapping measures or infer district counts. Population denominators need a compatible year, geography and definition. Treat the IPC/BNS transition explicitly. New source revisions require review and documented provenance. See [migration gates](docs/PRODUCTION_DATA_MIGRATION.md).

## UI and accessibility

Use the approved [brand identity](frontend/BRAND.md), clear labels, contrast and keyboard interactions. Maintain a data table alternative to visualizations. Keep published and experimental data separate. Verify both mobile and desktop layouts; do not introduce external tracking or upload local research files.

## Review checklist

- Scope and intended behavior are described.
- Regression tests cover the bug or new behavior.
- Source citations, units and data limitations are explicit.
- No secrets, personal data, production exports or unlicensed assets are included.
- Public contracts and documentation remain consistent.
- Existing checks pass, or remaining failures are explained.

See the [code of conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md) for community expectations and sensitive reports.
