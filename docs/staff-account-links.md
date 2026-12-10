# HireMe staff account setup and recovery

Administration opens the Users tab when the signed-in staff member has access. The Activity panel displays the newest 25 allowlisted changes for the selected account, without network addresses, raw audit metadata, or credential data.

## Email links

- Use **New user → Email a setup link** to invite a new internal account with no initial password and no roles assigned. Existing administrator-set password creation remains available.
- A super administrator with user update permission can send or resend a password setup or reset link for an active internal user. Links are sent only to the saved account address. They are never returned in the API response.
- Invitations expire after 24 hours; reset links expire after 30 minutes. Links are single-use and only their hashes are stored. Issuing a replacement invalidates the previous link. Suspending or archiving an account invalidates outstanding links.
- Successful setup or reset invalidates existing refresh sessions and previously issued access tokens. It does not change the user's roles or create a session.

## Configuration

Apply the staff credential links database migration before starting this version of the API. Without an email configuration, the staff link actions fail closed and manual account creation remains available.

For isolated tests, set `STAFF_ACCOUNT_MAIL_OUTBOX` to a private temporary directory under the test workspace. This is accepted only with `NODE_ENV=test`. The files hold one-time secrets: never publish them, attach them to a report, or retain them outside that test workspace.

To enable delivery on an approved deployment, configure `STAFF_ACCOUNT_RESEND_API_KEY` and `STAFF_ACCOUNT_MAIL_FROM` with an authorized sender. `API_CORS_ORIGIN` must be the trusted HTTPS app origin; the link is built from that configuration, not the incoming request. Verify a sanitized staging invitation before enabling real staff delivery.
