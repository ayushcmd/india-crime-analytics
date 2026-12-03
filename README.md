<div align="center">
  <img src="frontend/public/brand-logo.svg" alt="India Crime Intelligence" width="420">
  <h1>India Crime Intelligence</h1>
  <p><strong>Explore published crime statistics. Understand their context. Research responsibly.</strong></p>
  <p>
    <a href="https://india-crime-analytics.vercel.app/">Live dashboard</a> |
    <a href="docs/README.md">Documentation</a> |
    <a href="docs/openapi.json">API reference</a> |
    <a href="https://github.com/ayushcmd/india-crime-analytics/issues">Issues</a> |
    <a href="CONTRIBUTING.md">Contribute</a>
  </p>
  <p>
    <a href="docs/RELEASE_V3.md"><img alt="Version 3.0.0-rc.1" src="https://img.shields.io/badge/version-3.0.0--rc.1-ED6504"></a>
    <a href="https://github.com/ayushcmd/india-crime-analytics/actions/workflows/ci.yml"><img alt="GitHub Actions CI" src="https://github.com/ayushcmd/india-crime-analytics/actions/workflows/ci.yml/badge.svg?branch=master"></a>
    <a href="https://github.com/ayushcmd/india-crime-analytics/actions/workflows/data-quality.yml"><img alt="Data quality" src="https://github.com/ayushcmd/india-crime-analytics/actions/workflows/data-quality.yml/badge.svg?branch=master"></a>
    <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-52657b"></a>
  </p>
</div>

---

An independent research and educational platform for exploring recorded crime in India. The default dashboard combines published government reference tables with transparent reporting controls, interactive charts, jurisdiction comparisons and reproducible research. Experimental analytics are kept separate from the published references.

> **Release status:** v3.0.0-rc.1 is a release candidate, not a published stable release or a certification of the production data. See the [release gates](docs/RELEASE_CHECKLIST.md).
>
> **Data status:** The legacy database and historical API snapshot have not been independently reconciled with NCRB tables. Published reference counts are separate from those records. Registered cases do not measure actual crime incidence or public safety.

## Contents

[Dashboard](#dashboard) · [Capabilities](#capabilities) · [Data coverage](#data-coverage) · [Architecture](#architecture) · [Technology stack](#technology-stack) · [Quick start](#quick-start) · [API](#api) · [Testing](#testing) · [Deployment](#deployment) · [Community](#community)

## Dashboard

[![Desktop dashboard showing the official overview, annual chart, jurisdiction comparison and data table](docs/assets/overview-desktop.png)](docs/assets/overview-desktop.png)

<details>
<summary>Mobile dashboard preview</summary>

<img src="docs/assets/overview-mobile.png" alt="Responsive official overview on a 390-pixel mobile viewport" width="390">

</details>

Actual browser captures from the local production build in [GitHub Actions run 47054010137](https://github.com/ayushcmd/india-crime-analytics/actions/runs/47054010137), master commit `e33907181a65ee0c8636980dae0e034c9a69a800`. These are reproducible build previews, not live deployment screenshots. See [screenshot provenance](docs/assets/README.md).

## Capabilities

| Published data and research | Experimental analytics |
|---|---|
| Interactive IPC/BNS and SLL overview | Legacy database and snapshot exploration |
| Annual counts and jurisdiction comparisons | Scoped comparisons and category analysis |
| Cybercrime reference and HTML/JSON reports | Paginated records and exports |
| Local GeoJSON boundary matching | Evidence-scoped CrimeBot assistant |
| Literacy, selected justice and legal references | Illustrative single-record rates |
| Exploratory annual research and local correlation | Explicit warnings about unverified records |

The application includes English and partial Hindi localization, keyboard-friendly navigation, an offline public application shell and responsive orange-and-white branding. Verified population denominators, comprehensive district statistics and authenticated boundary archives are not bundled.

## Data coverage

| Reference | Reporting period | Source |
|---|---|---|
| Cognizable IPC/BNS cases | 2021–2024 | [MHA Lok Sabha Q332](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU332_IPwQN0.pdf?source=lsapps), [Rajya Sabha Q407](https://sansad.in/getFile/annex/269/AU407_UbEvYl.pdf?source=pqars) |
| Special and Local Laws (SLL), combined IPC + SLL | 2021–2023 | [MHA Rajya Sabha Q407](https://sansad.in/getFile/annex/269/AU407_UbEvYl.pdf?source=pqars) |
| Registered cybercrime | 2020–2024 | [MHA / PIB, Annexures I and II](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2287039&lang=1&reg=48) |
| Literacy (age 7 and above) | July 2023–June 2024 | [MoSPI Lok Sabha Q4441](https://sansad.in/getFile/loksabhaquestions/annex/185/AU4441_bSNrYF.pdf?source=pqals) |
| Selected SC/ST conviction-rate indicators | 2022–2024 | [MHA / PIB](https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2290065&lang=2&reg=48) |

The main crime-count references cover 36 states and union territories. Reporting years differ from publication dates. Combined and component measures overlap; do not add them together. The 2024 IPC/BNS transition is a classification break, not a comparable safety trend. Missing counts are not zero. Consult the [source inventory](docs/SOURCE_INVENTORY.md), [methodology](docs/METHODOLOGY.md), and [rate policy](docs/RATE_POLICY.md) before interpreting data.

## Architecture

![Architecture diagram showing independent published references, local research, experimental API, MongoDB and Groq](docs/assets/architecture.svg)

Published reference views read bundled JSON without contacting the legacy API. The experimental workspace requests scoped, bounded data through Express. The optional Groq provider receives constrained statistical evidence; it is not an authoritative crime source. Python validation and local MongoDB staging run separately from production.

<details>
<summary>Repository structure</summary>

```text
india-crime-analytics/
├── frontend/
│   ├── public/             Brand, PWA and static assets
│   ├── src/components/     Dashboard and research views
│   ├── src/data/           References, filters and contracts
│   ├── src/hooks/          Scoped data retrieval
│   ├── scripts/            Build, offline and snapshot tools
│   ├── browser/            Browser smoke tests
│   └── tests/              Frontend regression tests
├── backend/
│   ├── src/routes/         Public API and assistant
│   ├── src/models/         MongoDB record schema
│   ├── src/config/         Query and evidence helpers
│   ├── src/middleware/     Validation, limits and caching
│   ├── src/scripts/        Local staging and read-only audit
│   └── tests/              API and MongoDB integration tests
├── data-processing/        Python validation and research scripts
├── docs/                   Methodology, API and release guidance
├── scripts/                Public deployment smoke test
└── .github/                CI, templates and dependency updates
```

</details>

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | [React 19](https://react.dev/), [Vite 8](https://vite.dev/), JavaScript and CSS |
| Charts | [Recharts 3](https://recharts.org/) |
| API contracts | [TypeScript 5.9](https://www.typescriptlang.org/), runtime validators |
| Backend | [Node.js 24 LTS](https://nodejs.org/), [Express 5](https://expressjs.com/) |
| Database | [MongoDB](https://www.mongodb.com/), [Mongoose 8](https://mongoosejs.com/) |
| Research assistant | [Groq SDK](https://console.groq.com/docs/overview), configurable model |
| Data validation | [Python 3.12](https://www.python.org/), JSON and source reconciliation |
| Browser testing | [Playwright](https://playwright.dev/), Chromium, Firefox, WebKit |
| CI | [GitHub Actions](https://github.com/features/actions), disposable MongoDB 8 |
| Frontend hosting | [Vercel](https://vercel.com/) |
| Offline support | Service worker, web app manifest, integrity-checked public assets |

Exact dependency versions are in the [frontend](frontend/package.json) and [backend](backend/package.json) manifests and lockfiles. See [runtime notes](RUNTIME.md).

## Quick start

Prerequisites: Git, Node 24 LTS and npm, Python 3.12 for validation, and a local MongoDB instance for experimental API features. The published overview can render independently of MongoDB.

```bash
git clone https://github.com/ayushcmd/india-crime-analytics.git
cd india-crime-analytics
```

**Backend** — in a terminal from the repository root:

```bash
cd backend
npm ci
# Configure backend/.env locally (see below).
npm start
```

**Frontend** — in a separate terminal from the repository root:

```bash
cd frontend
npm ci
# Set VITE_API_URL=http://localhost:5000 in frontend/.env.local
npm run dev
```

Open the local URL printed by Vite. The API defaults to port 5000.

### Environment variables

| Variable | Location | Purpose |
|---|---|---|
| `MONGODB_URI` | backend/.env | Local or explicitly approved database URI |
| `PORT` | backend/.env | Optional API port; defaults to 5000 |
| `CORS_ORIGINS` | backend/.env | Comma-separated allowed browser origins, including your local Vite origin when needed |
| `GROQ_API_KEY` | backend/.env | Optional provider credential |
| `GROQ_MODEL` | backend/.env | Optional model; defaults to `openai/gpt-oss-120b` |
| `VITE_API_URL` | frontend/.env.local | API origin; local example: `http://localhost:5000` |

Never commit secrets or expose them through Vite variables. Use a dedicated local demo database, not production. The demo seed defaults to dry run; `npm run seed -- --apply` explicitly targets the isolated local demo database only. Follow [demo safety](backend/DEMO_SEED.md) before applying anything. For published references, see [migration guidance](docs/PRODUCTION_DATA_MIGRATION.md).

## API

The [OpenAPI specification](docs/openapi.json) documents request parameters and response contracts.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Process liveness |
| GET | `/ready` | MongoDB readiness |
| GET | `/api/crimes?page=1&limit=250&year=2024` | Bounded, filtered record page |
| GET | `/api/states` | State summary |
| GET | `/api/analytics/dashboard` | Scoped record totals |
| GET | `/api/analytics/trends` | Annual trends for selected state/category |
| GET | `/api/analytics/comparison` | State record sums and limited illustrative rates |
| POST | `/api/ai/chat` | Scoped research assistance |

```bash
curl 'http://localhost:5000/api/crimes?page=1&limit=100&year=2024&state=Bihar'
```

The record API is read-only. Maximum page size is 500; clients must follow pagination metadata. Trend endpoints intentionally span available years. The legacy API does not independently authenticate crime data. See [pagination](backend/PAGINATION.md), [public API security](backend/PUBLIC_API_SECURITY.md), and [AI configuration](backend/AI_CONFIG.md).

## Testing

Run each block from the repository root in a separate shell:

```bash
cd backend
npm ci
node --test tests/*.test.js
```

```bash
cd frontend
npm ci
npm run typecheck
npm test
npm run build
```

```bash
cd data-processing
python -m unittest test_validate_dataset.py
```

[GitHub Actions](https://github.com/ayushcmd/india-crime-analytics/actions) runs unit, contract, data-quality, disposable MongoDB and browser tests. The [reference staging workflow](https://github.com/ayushcmd/india-crime-analytics/actions/workflows/reference-staging.yml) includes synthetic query benchmarks; those results are not production measurements. The [browser workflow](https://github.com/ayushcmd/india-crime-analytics/actions/workflows/browser-smoke.yml) produces screenshot artifacts.

## Deployment

The [live frontend](https://india-crime-analytics.vercel.app/) is hosted on Vercel. The frontend build must use the approved backend URL and HTTPS. Configure backend secrets in the hosting provider, not the repository. Verify the exact deployed revision, readiness, scoped AI behavior and report downloads before publishing a stable release.

- [Deployment verification](docs/BROWSER_DEPLOYMENT_CHECKS.md)
- [Public smoke workflow](https://github.com/ayushcmd/india-crime-analytics/actions/workflows/deployed-smoke.yml)
- [Release checklist](docs/RELEASE_CHECKLIST.md)
- [Release notes](docs/RELEASE_V3.md)
- [Production data migration](docs/PRODUCTION_DATA_MIGRATION.md)

A Vercel quota rejection does not itself establish a code failure. Keep testing and deployment verification separate; avoid repeated redeployments during rate limiting.

## Community

Contributions that improve reproducibility, data quality, accessibility and documentation are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md), and [SUPPORT.md](SUPPORT.md). For a guide to the documentation, visit [docs/README.md](docs/README.md).

[Open issues](https://github.com/ayushcmd/india-crime-analytics/issues?q=is%3Aissue+is%3Aopen) · [Pull requests](https://github.com/ayushcmd/india-crime-analytics/pulls) · [Releases](https://github.com/ayushcmd/india-crime-analytics/releases)

## License and attribution

The project's software is licensed under the [MIT License](LICENSE). Third-party data, government source material and boundary archives may have separate reuse terms. Verify those terms before redistribution; the software license is not a blanket license for all data. Source citations are provided for research transparency, not government affiliation or endorsement.

<div align="center">
  <img src="frontend/public/app-icon.svg" width="42" alt="India Crime Intelligence mark">
  <p><strong>India Crime Intelligence</strong><br>From recorded cases to responsible research.</p>
</div>
