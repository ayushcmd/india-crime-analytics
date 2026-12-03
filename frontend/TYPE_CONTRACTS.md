# Incremental TypeScript migration

DTOs and guards live in `src/data/api-contracts.ts`. The TypeScript 5.9.3 compiler is a locked development dependency. From frontend, run `npm ci` then `npm run typecheck`; CI uses the same commands and caches npm downloads, rather than downloading an ephemeral compiler with npm exec. Full migration and integration of all runtime guards remain #21.
