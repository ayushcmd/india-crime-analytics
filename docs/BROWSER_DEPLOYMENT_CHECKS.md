# Browser and deployment checks

Browser smoke runs a local production build with Playwright 1.65.2 installed into an isolated CI runner directory. The application lockfiles and runtime dependencies are unchanged. This is a pinned smoke runner, not a full dependency migration. Tests exercise the official overview, scope selection, report export, actual service worker installation and offline reload, mobile navigation and forecast withholding. External requests are blocked; no live API or AI keys used. This is Chromium only, not exhaustive cross-browser or accessibility testing.

The worker serves its own cached shell while controlled, avoiding a new index with incompatible old cached assets during a deployment. A new version activates when old tabs close. Vercel adds basic security headers; CSP and cross-origin deployment configuration require separate review.

After deployment, manually run **Deployed public smoke** in Actions. It checks fixed public GET endpoints only; no POST, secrets, or database writes. Passing it verifies basic endpoint contracts, not data authenticity, provider compatibility or production latency. If hosting sleeps, readiness may time out. Review actual Actions results before declaring deployment healthy.
