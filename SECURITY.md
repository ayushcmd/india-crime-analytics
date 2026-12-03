# Security policy

## Supported scope

The current development line is v3.0.0-rc.1. It is a release candidate, not a production security certification. No older release maintenance or response-time SLA is promised.

## Reporting a vulnerability

Use [GitHub private vulnerability reporting](https://github.com/ayushcmd/india-crime-analytics/security/advisories/new) if enabled. Otherwise, contact the maintainer through a private channel listed on their [GitHub profile](https://github.com/ayushcmd). Do not post exploit details, credentials, personal data, or production database information publicly.

Include the affected revision, component, minimal sanitized reproduction, impact, and any proposed mitigation. Use a local test instance. Do not test against live users, production systems or data without explicit authorization. Coordinate disclosure with the maintainer.

## Security boundaries

- Public records endpoints are read-only. Database imports use separate trusted local tooling.
- Never commit provider credentials, database URIs or sensitive exports.
- Treat experimental data as unverified and avoid sending personal information to CrimeBot.
- The offline shell caches public assets; AI responses and arbitrary API traffic must not be cached by the service worker.
- Production migration, secret rotation and deployment changes require separate approval.

See [API security](backend/PUBLIC_API_SECURITY.md), [AI configuration](backend/AI_CONFIG.md), and [deployment verification](docs/BROWSER_DEPLOYMENT_CHECKS.md).
