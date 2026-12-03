# v3 proposed release notes

This release note describes the Phase 3 pull requests, not an already deployed release.

| PR | Scope |
| --- | --- |
| #54 | Responsive navigation, local research, exports, cybercrime workspace and official helplines |
| #55 | Evidence-backed research assistant with deterministic fallback |
| #56 | Local GeoJSON explorer; official geometry not bundled |
| #57 | Bounded analytics cache and consolidated queries |
| #58 | Reconciled official 2020–2024 cybercrime reference, selected legal mappings and justice reference |

Merge #54 before #58. Review all CI jobs, perform browser checks (desktop/mobile and keyboard), verify accessibility, deploy frontend and backend together, confirm environment variables, and smoke-test the deployed API and research assistant. No screenshots or production benchmarks have been captured here.

## Known limits
- The general crime dataset is still unverified (#4); verified references do not change that.
- The full crime taxonomy, official geometry, district observations and population denominators are not yet sourced.
- The new source-backed cybercrime module covers 2020–2024, not 2025. Legal mappings and justice statistics are deliberately limited subsets.
- Hindi localization covers shell/navigation and helplines, not all charts.
- The assistant explains selected database evidence and may still make errors. Full natural-language retrieval and provider tests remain pending.
- The cache is process-local, 30 seconds, and does not guarantee dataset version consistency. Production benchmarks pending.
- No automatic merge or production database migration is part of these PRs.
