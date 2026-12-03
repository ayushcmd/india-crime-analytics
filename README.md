# India Crime Intelligence

<img src="frontend/public/brand-logo.svg" alt="India Crime Intelligence" width="380" />

A source-backed reference dashboard and separate experimental platform for exploring recorded crime data in India. React 19/Vite 8 frontend with Recharts 3, Express 5/MongoDB API, Python staging validation and optional Groq research assistant.

**Data status:** The general dashboard database and bundled historical snapshot are not independently reconciled with NCRB tables. Synthetic demo data is separate and must never be used as official statistics. The default overview uses separate published government reference tables. Their reconciliation does not authenticate the legacy database.

| Published reference | Reporting coverage |
|---|---|
| IPC/BNS cognizable registered cases | 2021–2024 |
| SLL and combined IPC + SLL registered cases | 2021–2023 |
| Registered cybercrime | 2020–2024 |
| Literacy (PLFS, age 7+) | July 2023–June 2024 |

See [source inventory](docs/SOURCE_INVENTORY.md) for publication dates, source links and limitations.

[Live application](https://india-crime-analytics.vercel.app) · [Issues](https://github.com/ayushcmd/india-crime-analytics/issues) · [Pull requests](https://github.com/ayushcmd/india-crime-analytics/pulls)

## Run locally

Requirements: Node 24 LTS (see [runtime notes](RUNTIME.md)), npm, a local MongoDB instance, and Python 3.12 for dataset validation.

```sh
cd backend
npm ci
# Create backend/.env from the variables described below.
npm start
```

In a separate terminal:

```sh
cd frontend
npm ci
# Set VITE_API_URL=http://localhost:5000 in frontend/.env.local
npm run dev
```

Backend environment variables (never commit secrets):
- `MONGODB_URI`: local or approved database connection.
- `PORT`: defaults to 5000.
- `CORS_ORIGINS`: comma-separated approved origins.
- `GROQ_API_KEY`: optional research assistant provider key.
- `GROQ_MODEL`: provider-supported model, default `openai/gpt-oss-120b`.

Local synthetic demo: `cd backend && npm run seed` is a dry run; `npm run seed -- --apply` explicitly replaces only the isolated local `crime-data-demo` database. See [demo safety](backend/DEMO_SEED.md). Never use that database in production.

## Tests

```sh
cd backend && npm ci && node --test tests/*.test.js
# from repository root:
cd frontend && npm ci && npm run typecheck && npm test && npm run build
# from repository root:
cd data-processing && python -m unittest test_validate_dataset.py
```

The MongoDB integration job runs in CI on a disposable service. The frontend contract typecheck is documented in [TYPE_CONTRACTS.md](frontend/TYPE_CONTRACTS.md). Check all GitHub Actions jobs before merging.

## Architecture

- `frontend/src/components`: dashboard, charts, filters and research UI.
- `frontend/src/data`: bundled snapshot, validation, filters, response cache and reference data.
- `backend/src/routes`: read-only crimes, states, analytics and AI routes.
- `backend/src/config`, `middleware`: query safety, validation, caching and data helpers.
- `data-processing`: offline reconciliation tools and source-provenance plan.
- `.github/workflows`: build, unit tests, integration tests, data quality and strict contracts.

## Data methodology

See [methodology](docs/METHODOLOGY.md), [dataset validation](data-processing/VALIDATION.md) and [provenance migration](data-processing/PROVENANCE.md). Source publication date, reporting year and retrieval date are different concepts. Missing values are not zeros. Counts are record sums, potentially overlapping categories. Reported cases do not establish actual safety.

## API

See [OpenAPI specification](docs/openapi.json) for the core public endpoints, including the evidence-backed assistant. `GET /api/crimes?page=1&limit=250&year=2024` returns a bounded page; clients must iterate pages. `/health` checks process liveness; `/ready` checks database connectivity. See [pagination](backend/PAGINATION.md) and [public API security](backend/PUBLIC_API_SECURITY.md).

## v3 release scope

See [release notes](docs/RELEASE_V3.md), [release gates](docs/RELEASE_CHECKLIST.md), and [remaining issue inventory](docs/REMAINING_WORK.md). The proposed package version is 3.0.0-rc.1; this is not a stable release or confirmation of deployment. Major framework upgrades are complete. Official database migration, authoritative GIS archive, complete translations, broader official category/justice datasets and live provider validation remain outstanding.

## Contributing

Create a branch for one scoped change. Add regression tests, link the issue, describe sources and limitations, and open a PR. Do not seed or migrate production in tests. Use staging and an approved backup/rollback plan for any production dataset change.

License: MIT (see repository license).
