# Wallet and security review — 15 Dec 2026

Scope: the client (`client/src`), the realm (`gno/r/earshot/earshot.gno`), `vercel.json`. Read against PRD §11 (INV-1 to INV-12) and §14.

## Wallet on every page

The Adena connection lives in `useAppState`, above the router, so it stays when you move between pages (sidebar links are in-app navigation). Checked by `client/test/walletSession.test.jsx` on every page in the nav. Try it hides the wallet on purpose (read-only) and shows it again when you leave.

Gaps found and fixed:

| # | Severity | Finding | Fix |
|---|---|---|---|
| W1 | High | If you switched account in Adena after connecting, Earshot kept the old address. A read-back built from one account's contacts could be signed by another account. | Sign checks `GetAccount` right before `DoContract`; a different address fails closed with `wallet_changed`. Earshot also listens to Adena's `changedAccount` / `changedNetwork` and follows the switch, cancelling anything waiting. |
| W2 | Medium | A page reload lost the connection. | Earshot remembers you connected (until Disconnect) and restores the address silently with `GetAccount`. No new Adena prompt. |

## Realm (fixed in mainnet prep, PRD §27 Phase 7, before M9)

| # | Severity | Finding | Suggested fix |
|---|---|---|---|
| R1 | Medium | Anyone can save you as a contact and `Ask` you without limit. Your inbox grows without bound, and `OpenRequests`, your page and `PayRequest` loop over it, so gas grows. Asks also fill your 50-line history and push real lines out. | **Fixed:** at most 20 open requests per person (`INBOX_FULL`) and one per asker (`ALREADY_ASKED`). New `DeclineRequest` lets you clear a request, which frees the slot. Still possible: many different addresses can each ask once; each pays its own gas and storage. |
| R2 | Low | GNOT sent with `AddContact`, `RemoveContact` or `Ask` stays in the realm. Earshot never sends any, but other callers could. | **Fixed:** these and `DeclineRequest` refuse any attached coin (`NO_GNOT_HERE`). |
| R3 | Low | Coins other than ugnot sent with `Send` / `PayRequest` stay in the realm. | **Fixed:** `ONLY_UGNOT`. |

## Client

| # | Severity | Finding | Suggested fix |
|---|---|---|---|
| C1 | Medium | In "pay request", the asker's note (80 chars, their text) was spoken before "sending N GNOT". A note like "sending 0 GNOT" could confuse a listener. | **Fixed:** the GNOT sent is read first, then "Their note, written by mum: …". PRD §11 INV-4 updated; test with a tricky note. |
| C2 | Low | App actions that attach GNOT have no balance check before Adena; the chain refuses instead. | Reuse `checkBalance` from `pay/plans.js`. |
| C3 | Low | CSP allows `'unsafe-inline'` scripts for the theme snippet in `index.html`. | Replace with a script hash. |

## Checked and fine

- INV-2: every signed action goes through the state machine, two confirms with a minimum gap, and a second action is refused while Adena is open.
- Money is BigInt ugnot; amounts parsed fail closed. No floats.
- Contract args are validated (names, addresses, numbers); `qeval` expressions only take validated names and addresses.
- Realm text is shown as React text, never as HTML. No `innerHTML` anywhere.
- RPC goes only to the two Gno hosts (CSP `connect-src`). Only public values in `VITE_` vars. `npm audit --omit=dev`: 0 vulnerabilities.
- Realm writes use the caller's own address (INV-11). `Send` and `PayRequest` refuse non-user calls.
