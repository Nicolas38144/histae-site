# Publishing and reading legal documents

The API stores the four translations of each edition in PostgreSQL. Publishing an existing
document updates the text served on the next read. The website needs a new build when the
reader, navigation, supported slugs or interface labels change.

## Which text belongs where?

| Document | Slug | Mobile decision |
| --- | --- | --- |
| Terms of use | `terms-of-use` | Required acceptance |
| Privacy notice | `privacy-policy` | Required acknowledgement |
| Sensitive data | `sensitive-data-consent` | Optional |
| Location | `location-consent` | Optional |
| Acceptable use | `acceptable-use-policy` | Information only |
| Law enforcement | `law-enforcement-policy` | Information only |

The [footer](../../components/site-footer.tsx) lists the six slugs from
[site configuration](../../config/site.json). Labels come from the localized message files.
[Child-safety standards](../child-safety.md) are a separate static page.

## Publish from the dashboard

A superadmin selects **Modifier** on the document, reviews all four translations, then chooses
**Vérifier et publier**. The final confirmation requires a review reference. A saved draft or a
reference correction does not change public text. Do not republish a document to check deployment.

API migration 012 installs the original text editions. Migration 013 supplies administrative metadata
and history. The site only needs the public reader. Restore PostgreSQL to recover editions and drafts.
Rolling back the static image alone cannot undo a publication.

## Read the current or a specific edition

| Browser URL | API request on the same origin |
| --- | --- |
| `/it/legal/privacy-policy/` | `GET /api/public/legal?slug=privacy-policy&language=it` |
| `/it/legal/privacy-policy/{version}/` | Same request with `&version={version}` |

Use an actual `ed-` identifier followed by 40 lowercase hexadecimal characters. A historical
consent label such as `v1` is not an archive ID. The [reader](../../components/legal-reader.tsx)
checks the slug, language, edition, Markdown heading, size and SHA-256 of the UTF-8 bytes.
A failed check offers a retry of the same request. The page never substitutes the latest edition
for a requested archive. The current reader does not display publication dates or an archive banner.

## Check a release

1. During [development](../development.md#connect-a-local-api), open a current page and inspect
   the public JSON response. Copy the returned `version` and open the corresponding archive.
2. Switch languages. The path must retain that version and the reader must request the selected language.
3. Through the production-style [edge routes](../deployment.md#api-routing), check that an unknown
   well-formed edition returns 404. Verify that API errors do not return a successful HTML response.
4. In staging, publish a different edition. Reload the current URL, then reopen the previous edition.
   Check the earlier text remains accessible. No administrative reference or draft should appear.
