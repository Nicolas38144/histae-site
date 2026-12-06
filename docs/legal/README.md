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
