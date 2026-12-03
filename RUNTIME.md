# Runtime and CI

Use Node.js 24.23.0 LTS (`nvm use` in either application), npm ci, and existing test/build commands. Configure hosting to the Node 24 LTS line; verify deployment logs. Dependency upgrades are reviewed through Dependabot rather than manually rewriting lockfiles. CI reports npm advisories without blocking builds until triage. The integration job uses an isolated disposable MongoDB service; never set MONGO_TEST_URI in production. Node 24 release: https://nodejs.org/en/blog/release/v24.23.0
