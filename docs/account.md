# Web account integration

The footer links to `/{locale}/account/data/`. The page explains what can be removed and provides
a support contact without requiring sign-in. An existing account UUID and its phone number are
required for self-service SMS sign-in. The authenticated page offers profile photo removal, location
erasure with consent withdrawal, sensitive profile data erasure with consent withdrawal, and
account erasure. Incomplete onboarding and Free access are supported.

## Public entry points

The public entry points for store declarations are [account erasure](https://www.histae.com/fr/account/data/#delete-account)
and [partial data erasure](https://www.histae.com/fr/account/data/#delete-data).

Keep the two fragment identifiers when editing the page. Verify both links while signed out,
then use a disposable account for the authenticated flow. For a privacy notice change, use
the [legal document workflow](legal/README.md) in the dashboard.

## Session and transport

All requests use the website origin. The [reverse proxy](deployment.md#api-routing) forwards
`/api/web/account/*` and `/api/web/privacy/*`. The API compares the browser’s `Origin` on mutations
with `WEB_ACCOUNT_ORIGIN`, for example `https://www.histae.com` in production. For local HTTP, use the
actual browser origin, such as `http://localhost:3000`.

Successful SMS verification sets a 30-minute cookie. The HTTPS name is
`__Host-histae_account` with `Secure`. Local HTTP uses `histae_account`. Both cookies are
host-only, `HttpOnly`, `SameSite=Strict` and scoped to `Path=/`. Sign-out and accepted account
erasure expire the cookie.

`lib/web-client.ts` sends the active locale as `Accept-Language`, uses same-origin credentials
and disables caching and redirects. A JSON body gets `Content-Type: application/json`.
Bodyless requests omit that header. The client imposes a 25-second deadline and supports caller
cancellation. `lib/account-data.ts` validates the fields used by the UI. The form keeps identifiers,
SMS codes and confirmation tokens in memory.

## Endpoints

The table lists the fields the site sends and reads. UUIDs in the contract are UUIDv4. Success
responses with a body use JSON. Error responses use `{ error: { code: string } }`, and an absent or
expired session returns `401`.

| Request | Input | Success |
| --- | --- | --- |
| `POST /api/web/account/otp/send` | `{ user_id, phone_number }` and a UUID `Idempotency-Key` header | `202` with `{ challenge_id }` |
| `POST /api/web/account/otp/verify` | `{ challenge_id, phone_number, otp }`, with the six-digit code as a string | `204` and a session cookie |
| `GET /api/web/account/session` | Session cookie | `200` with `{ user_id, onboarding_complete }` |
| `DELETE /api/web/account/session` | Session cookie | `204` and an expired cookie |
| `DELETE /api/web/privacy/data` | Session cookie and `{ category }`, with `photo`, `location` or `sensitive_profile` | `204` |
| `POST /api/web/privacy/deletion-token` | Session cookie, empty body | `201` with `{ confirmation_token }` |
| `DELETE /api/web/privacy/account` | Session cookie and `{ confirmation_token }` | `202` with `{ request_id, status: "in_progress" }` and an expired cookie |

The API uses the authenticated session to identify the account for deletion. The token for full
erasure is single-use and has the form `<uuid>:<43 base64url characters>`. The site treats it as an
opaque value after validation.

## Browser behavior

The form reuses the SMS idempotency key for the same input while the send attempt is active.
After submitting the code it fetches the session, including after a lost verification response
because the browser may already have received the cookie. A `401` during an authenticated action
returns the user to sign-in.

All deletion actions require typing `HISTAE`. Full account erasure first requests the one-time token.
The `202` receipt acknowledges an accepted request for background erasure. If the response to the
erasure request is lost, the page asks the user to contact support and sends no automatic retry.
Store subscriptions are managed with the original store, including after account erasure.
