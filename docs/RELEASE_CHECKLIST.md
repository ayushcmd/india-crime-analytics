# Release candidate gates

Before publishing a stable release, the maintainer should record the exact merged commit and evidence for each gate. Do not publish a stable tag solely because this document exists.

- [ ] All PRs reviewed, merged by maintainer, and all workflows green on the same master commit (including Firefox/WebKit when PR #76 is merged).
- [ ] Initial/total JS/CSS budgets pass when PR #77 is merged; record actual build sizes, no unsupported latency claims.
- [ ] Production frontend and backend deploy from reviewed versions; verify hosting dashboard build/runtime configuration and HTTPS.
- [ ] Run Actions → Deployed public smoke → Run workflow on master; inspect all endpoint results. Verify official homepage, service worker/version update and report downloads on deployed frontend.
- [ ] Manually smoke-test scoped Groq response and deterministic fallback using existing configured credentials; never commit secrets.
- [ ] Review real mobile devices, screen reader behavior, Hindi editorial quality and print/PDF layout.
- [ ] Keep legacy data clearly marked experimental. Independently compare original tables, and do not switch production DB before reviewed backup and tested restoration; see PRODUCTION_DATA_MIGRATION.md.
- [ ] Review outstanding issues and decide whether remaining limitations are acceptable for a labeled preview; do not claim full official data coverage or accessibility conformance.
- [ ] Align stable version metadata, rerun clean installs/builds/tests, then manually create tag/release with honest limitations.

Rollback: retain prior hosting deployment IDs and database snapshot/version pointers; revert application deployments together if API contract checks fail. Database changes require a separate reviewed migration plan. No production access or release publishing is performed by this PR.
