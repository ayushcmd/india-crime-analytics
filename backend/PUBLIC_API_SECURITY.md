# Public API security

The public crime API is read-only. Import records with trusted command-line tooling, not HTTP POST. Configure `CORS_ORIGINS` as a comma-separated list of permitted browser origins; defaults include the deployed frontend and local Vite development. CORS is not authentication. Request JSON is limited to 64 KiB. Public analytics filter validation uses explicit scalar checks and rejects unknown keys. Baseline response headers are set without adding runtime dependencies; Zod/Helmet adoption and wider observability can be evaluated in the modernization issues.

Run `node --test tests/*.test.js` in `backend` after `npm ci`. No live database is required for these tests.
