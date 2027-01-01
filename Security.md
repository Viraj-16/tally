# Tally security and import checklist

This is a local prototype. The checks below reduce specific risks. They cannot guarantee safety or replace an independent review.

## Before using real account data

1. Use a trusted copy on a private, updated device with disk encryption, a screen lock and a browser profile without untrusted extensions. Keep the file at the same path. Work in one tab.
2. Export one account at a time. Prefer a copy containing only symbol, quantity, market value and currency. Remove identifiers, including account numbers, from file names and contents. Use a nickname. Never enter broker credentials or government identifiers.
3. Match the preview to the statement. Confirm the account type, valuation date, total, currency and FX rate. Replace the matching nickname when refreshing. Verify contribution room separately.
4. Save explicitly in the vault after changes. Use a unique passphrase of at least 14 characters stored in a password manager. Test unlocking with fictional records first. Lock manually when leaving. Keep original records separately.
5. Protect the original CSV and browser profile. Clearing site data, moving the file or losing a passphrase can prevent access. Erase local data removes this browser's vault and earlier Tally storage keys. It cannot remove backups or downloaded files.

## Threats and prevention

| Risk | Implemented control | Remaining exposure |
|---|---|---|
| Unwanted network transmission | No remote libraries, login, analytics or broker API. Content Security Policy limits app requests to the optional local quote helper. Source links open on request. | A modified HTML file or malicious extension could bypass controls. |
| Stored data exposure | AES-256-GCM encryption with random salt and IV, PBKDF2-SHA-256 at 600,000 iterations, manual save and lock. No stored passphrase. | Working data is visible in an unlocked tab. A weak passphrase, compromised device or captured keystrokes can defeat protection. No automatic lock or recovery. Previous prototype storage is separate and may be plaintext. |
| Script or spreadsheet content | Script hash policy, escaped display, restricted symbols and numeric parsing. No formulas are evaluated. | Opening the original file in a spreadsheet is outside Tally. Avoid untrusted exports. |
| Large, malformed or ambiguous input | CSV extension, UTF-8 decoding, file, row, column and field limits, required headers, error preview. Invalid holdings block replacement. | A syntactically valid file can still be inaccurate. Broker layouts vary. |
| Double counting or stale data | Per-account replacement with confirmation, date check, duplicate symbol and currency checks. | Different nicknames can represent the same account. Missing identifiers can hide mixed accounts. Activity attachments are notes and may overlap. |
| Inaccurate recommendations | Tax assumptions and sources visible, manual eligibility and room, separate account snapshots and review records. | No verification of eligibility, securities, dividend type, FX rates, tax slips, future rates or real-time values. |
| Data loss | Explicit save status, error messages and stale-vault checks. | Unsaved changes disappear on reload. No synchronization or automatic backups. |

## Browser checks performed with fictional inputs

- Valid CAD and USD import with conversion, followed by replacement under the same nickname.
- Blocked missing FX rate, duplicate position, unsupported currency, mixed account identifiers, unclosed quote, invalid formula-like and HTML-like symbols, and file over 1 MB.
- Saved and reopened encrypted decisions and holdings after reload. Rejected an incorrect passphrase.
- Verified separate U.S. withholding treatment in a direct RRSP and Canadian fund, a combined RRSP and FHSA deduction, and an over-budget allocation.

## Before enabling any live brokerage connector

Keep credentials out of the HTML file. Require broker-hosted authorization, read-only account and holding scopes, consent per account, revocation, expiring sessions, secure server-side token storage, access isolation, log redaction, reconciliation, and explicit freshness indicators. Test revoked access, expired sessions, partial updates, replayed syncs, cross-account access, outages, deletion and incident response before release. Live access is absent in this build.

Further guidance is available in the [OWASP file upload checklist](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) and [browser storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html).

## Optional market data

Ticker lookups send only requested symbols, including CAD=X for USD conversion, to the loopback helper on 127.0.0.1 port 18742. It calls a fixed Yahoo Finance HTTPS endpoint. Yahoo sees the requested tickers, timing and network address, which can reveal investment interests. Do not use lookup for sensitive or untrusted symbol lists. No account labels, quantities, cost bases, credentials, CSV files or vault contents are sent. Manual imports work without the helper.

The helper validates symbols and request shape, disallows redirects, limits requests, and exposes no file or vault operations. A null browser origin is shared by other local pages and sandboxed frames. It is not authentication. Other local software could occupy the port or submit requests. Stop the helper when finished and verify market data before relying on it.
