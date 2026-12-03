# Incremental TypeScript migration

DTOs and runtime guards live in `src/data/api-contracts.ts`. CI checks those definitions and the existing JS API configuration with strict settings. Run `npm exec --yes --package=typescript@5.9.3 -- tsc --project frontend/tsconfig.contracts.json` from the root. Current guards are not yet integrated into all call sites; migrate runtime boundaries after pagination/filter PRs merge. Backend and frontend DTO sharing and full TypeScript dependency/lockfile migration remain tracked in #21.
