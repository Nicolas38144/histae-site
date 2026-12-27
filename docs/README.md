# Website operations

## Choose a workflow

1. **Edit static content.** Follow [development](development.md), update all four languages,
   then run the [build and browser checks](development.md#checks). Release the export and its
   generated security headers together.
2. **Publish an existing legal text.** Use the dashboard and verify the
   [current and archived readers](legal/README.md). The static export does not contain legal Markdown.
3. **Change account behavior.** Confirm the [request and session contract](account.md),
   then test through the [edge proxy](deployment.md#api-routing) with a disposable account.
4. **Release the container.** Follow [deployment](deployment.md), then check [indexing](seo-indexation.md)
   and the [public child-safety page](child-safety.md).

## Diagnose a page

| Symptom | First check |
| --- | --- |
| Marketing pages work, legal pages show Retry | Inspect the status and response type of `GET /api/public/legal`. HTML usually indicates a routing error |
| A current edition opens, an archived edition returns 404 | Compare the exact slug and version with the API, then check the versioned route at the edge |
| Sign-in returns 403 | Compare the browser origin with `WEB_ACCOUNT_ORIGIN`, including the port |
| Sign-in succeeds and the next request returns 401 | Inspect cookie attributes and the origin of the next request without logging the cookie |
| HTML loads but controls do not respond | Check the browser CSP errors and the generated header map for the deployed export |
| A price or store link is stale | Check `config/site.json`, the export and the deployed image |

The API repository defines the HTTP contract in `docs/api/http-contract.md`. Administrative edits use
the dashboard. Neither API credentials nor administrative sessions belong in the static build.
