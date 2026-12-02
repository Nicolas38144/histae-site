# Website roadmap

[Documentation](README.md#documentation)

This backlog tracks release work for the four-language site and its same-origin API integration.

## Priorities

| Workstream | Priority | Remaining outcome |
| --- | --- | --- |
| S01: legal content and contacts | P0 | Reviewed information matching the actual publisher and data flows |
| S02: product and commercial accuracy | P0, recurring | Marketing, API and store information reconciled for each release |
| S03: launch and account journeys | P1 | Official download links, support and verified account/data management |
| S04: automated quality | P1/P2 | Focused checks for missing content, navigation and critical regressions |
| S05: accessibility and performance | P1 | Agreed browser/device coverage and measured usability targets |
| S06: hosting and operations | P1 | Verified edge behavior, monitoring and rollback |

## S01: legal content and contacts

- Confirm publisher details, support/privacy/security contacts and website-specific notices.
- Reconcile actual server/CDN logging, session cookies, processors and retention with the documents.
- Review the six legal documents and their translations. Record approval and align the four API versions.
- Define version history and explicitly review indexing after approval.

Done when the [legal workflow](docs/legal/README.md) has an identified owner and reviewed content
matching the hosted service. Pending-validation wording is not an approval record.

## S02: product and commercial accuracy

- Assign owners for prices, quotas, availability and public product claims.
- Reconcile configured credit quotas, benefit descriptions and actual store offers with the API.
- Keep Premium descriptions aligned with mobile store offers and prices presented in the app.
- Review screenshots, consent/location/photo behavior, credit rules and payment wording per release.

Done when the release records its app/API versions and content approval without making marketing
pages depend on live API availability.

## S03: launch and account journeys

- Add official store links only when the corresponding platform is available; verify support paths.
- Validate SMS authentication, expired sessions, partial erasure and confirmed account deletion.
- Verify official mobile store subscription-help links on representative devices.
- Deploy compatible website/API changes and verify the final public routes and cache bypass.

Done when visitors reach the intended official app or account journey and availability is stated
accurately. Fixture tests alone do not establish deployed API behavior.

## S04: automated quality

- Keep static checks aligned with the published routes, metadata, assets and translations.
- Add focused coverage when a change introduces a new release risk.

Preserve the existing SEO, account and privacy regression checks. Done when important content and navigation
errors fail the release checks without introducing a broad test suite for every visual change.

## S05: accessibility and performance

- Agree supported devices, browsers and measurable asset/performance budgets.
- Keep keyboard navigation covered by `tests/mobile-navigation.spec.ts`. Check mobile overflow,
  reduced motion and image loading when reviewing layout changes.
- Complete manual screen-reader, zoom, contrast and cross-browser checks on representative devices.
- Measure the hosted mobile experience, image loading and behavior on slow connections.

Done when representative pages meet the agreed targets and regressions are addressed before adding
new animation or third-party scripts.

## S06: hosting and operations

- Validate the generated CSP with the runtime image and verify it is preserved through the CDN.
- Verify canonical/locale redirects, HTTPS, account privacy headers, 404s and CDN cache rules.
- Review all log sinks and exported files for unintended sensitive data.
- Verify availability/certificate monitoring and rollback to an identifiable previous artifact.

Done when the [deployment checks](docs/deployment.md#release-verification) pass on the real hosting
stack. Do not infer production behavior from the local static build.

## Scope and completion

The public site does not expose the administrator dashboard. Waiting lists, newsletters, analytics
and additional collection are separate product decisions. Keep mobile functionality and access
decisions in the app/API; the website exposes only authenticated account/data management.

For each completed item, update its durable guide and remove obsolete backlog detail. Review the
four locales, run checks appropriate to the change and identify any production verification still
outstanding. Do not turn the README into a dated work log.
