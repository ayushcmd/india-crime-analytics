# Instant dashboard data

The dashboard renders a compact, versioned analytics snapshot before contacting the API. The snapshot is captured from the public crime-data endpoint. The underlying records have not been independently verified and may include synthetic data. API capture alone does not establish official provenance. It omits database IDs, population, timestamps, and other detailed-record metadata. Year, state, and category filters work on the snapshot without a server connection.

Successful API responses are saved in browser storage, scoped to the API URL, endpoint, and request parameters. Responses fetched after the bundled snapshot take precedence on later visits. Storage is capped at 40 responses; corrupt or unavailable storage falls back to the snapshot. A capture/fetch timestamp identifies the displayed data. It describes when the data was retrieved, not when the underlying dataset was published.

Dashboard statistics, comparisons, and trends refresh independently in the background. Requests time out after 65 seconds to allow a Render cold start. Changing filters cancels obsolete requests, and failed refreshes retain the matching saved data with a Retry button. Detailed crime records are requested only on tabs that need them; the Records table never displays the compact snapshot as database records.

## Refreshing the bundled snapshot

From `frontend`, run:

```sh
npm run snapshot:refresh
npm test
npm run build
```

Commit the updated `src/data/dashboard-snapshot.json` and deploy the frontend. Set `VITE_API_URL` in the shell to capture from another backend. The script rejects failed, empty, or malformed responses. Snapshot generation is deliberately separate from the build so an unavailable backend cannot break a deployment.

The snapshot stays useful during an API outage, but it does not eliminate backend cold starts or provide a full offline application before the frontend assets have loaded.
