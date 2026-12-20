# Legal content

The site publishes six Markdown documents in four languages. French sources are in this directory.
English, Spanish and Italian use the same filenames under `en/`, `es/` and `it/`. The mapping in
`config/site.json` gives each document a stable URL under `/{locale}/legal/`. Start each file with
its title as a level-one heading. The footer links to each document in the active language.

| Source file | URL segment |
| --- | --- |
| `conditions-utilisation.md` | `terms-of-use/` |
| `politique-confidentialite.md` | `privacy-policy/` |
| `consentement-donnees-sensibles.md` | `sensitive-data-consent/` |
| `consentement-localisation.md` | `location-consent/` |
| `politique-utilisation-acceptable.md` | `acceptable-use-policy/` |
| `protocole-forces-ordre.md` | `law-enforcement-policy/` |

Keep policy changes consistent across all four languages. Run `pnpm build` to check the rendered
pages and links, then verify the exact URLs after deployment. The documents are public and
excluded from the sitemap via the [indexing policy](../seo-indexation.md).

Legal review is pending for the publisher and controller details, retention and backup
practices, and final subscription terms. Preserve pending-review labels until those details
are confirmed. A displayed date identifies the document and does not record approval.

For a revision about the website itself, use the [account contract](../account.md) for what
the browser sends and the [deployment guide](../deployment.md#security-headers-and-logs) for
headers and logging. Confirm the corresponding production behavior before changing a public claim.
In particular, review the privacy policy’s wording about access, rectification and portability
against the self-service deletion controls described in the account contract.


## Immutable editions

Each archived version has four permanent paths of the form
`/{locale}/legal/{document}/{version}/`. The general legal links keep their existing routes.
The version archive lives in `docs/legal/editions` and is checked before the static build.
The content is the exact Markdown of each translation, decoded as strict UTF-8 (a possible
initial UTF-8 BOM is removed), with CRLF and CR replaced by LF. The SHA-256 digest covers
the resulting UTF-8 byte sequence including whitespace and final newline. Navigation and
generated HTML are excluded.

The version identifier is `ed-` plus the first 40 hexadecimal digits of SHA-256 of
the compact UTF-8 JSON array `[slug, ["fr","en","es","it"], [four translation digests]]`.
The full 64-character digest is retained independently for each translation.

After legal review of changed source files, run `node scripts/legal-archive.mjs --append`
and then `pnpm build`. Keep all existing archive files and manifest entries.
Synchronize the four consent documents with the API registry via an additive migration.
Publish the site and verify all four version-specific URLs before the superadministrator
selects a new edition in the dashboard. The archive is evidence of content identity,
not evidence of acceptance or review. Historical documents without verified source
must be identified separately from the new archive.

The initial archive preserves pending-review text verbatim. Legal approval is required
before publishing it as the effective consent catalogue.
