# Express 5 migration

The runtime is locked to Express 5.3.0. Scalar query parsing is explicit; duplicate and nested keys are rejected before database queries. Compressed request bodies are not accepted; JSON remains limited to 64 KiB. Invalid percent-encoded route paths return 400. Existing route paths and read-only API contracts are retained. See https://expressjs.com/en/guide/migrating-5/. Run `npm ci` and `node --test tests/*.test.js` in backend. Deploy to staging and run the public smoke workflow before declaring production compatibility. No production migration performed.
