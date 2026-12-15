# PROJECT_STATE — Earshot on Gno

> Where the project actually stands right now. A progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase, before committing. Only write what was verified — never what "should" work.
> If this file and the repo disagree, the repo wins. Fix this file.

**Last updated:** 2026-12-15 01:20 WAT · **By:** Claude (docs only) · **Commit:** `26296d6` (docs only)

---

## 1. Right now

- **Active phase:** Phase 0 — New repo + strip Solana + Gate 0 (PRD §27)
- **Status:** Not started. Docs written.
- **Next step:** Copy the Solana Earshot app into this repo (without its `.git`), remove the Solana parts, run Gate 0.
- **Blocked by:** nothing. Repo `london160771/earshot-gno` exists with these docs.

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Review checkpoint |
|---|---|---|---|---|
| 0 — New repo + strip Solana + Gate 0 | Not started | | | — |
| 1 — Realm on testnet | Not started | | | A |
| 2 — Listen + Adena + Try it | Not started | | | — |
| 3 — Pay: contacts, send, ask, requests | Not started | | | — |
| 4 — Voice browser on the quest board | Not started | | | B |
| Rough entry (Tue 10 PM WAT) | Not started | | | — |
| 5 — More apps + @names | Not started | | | — |
| 6 — Daily cap with a session key | Not started | | | — |
| 7 — Mainnet, docs, video, final entry | Not started | | | C |

Never mark a phase Done until its PRD acceptance criteria pass.

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate (app) | `npm run verify` | — | — |
| Realm tests | `npm run test:realm` | — | — |
| UI at 390px | screenshot | — | — |
| Fixtures (PRD §19) | `npm test` | — | — |

## 4. What works (verified)

- Nothing in this repo yet.
- Earlier local test (before this repo): `docs/reference/gate6/` — an early Earshot realm passed `gno test` on 2026-12-14 with gno commit 7bba385: new-contact wait, unknown name, wrong amount, wrong asker and paying twice all refused; Render printed plain sentences. Not deployed anywhere.

## 5. Real vs mocked right now

See `REAL_VS_MOCKED.md`. Short version: nothing is built or deployed yet.

## 6. Live proof

| Item | Value |
|---|---|
| Live app (Vercel) | none yet |
| Network | none yet |
| Testnet realm path | none yet |
| Mainnet realm path | none yet |
| Real transactions | none yet |

## 7. Demo recordings (PRD §22)

| Act | Recorded? | File / link | Date |
|---|---|---|---|
| 1 — The wall | no | | |
| 2 — Gno is different | no | | |
| 3 — Real action (take a quest) | no | | |
| 4 — Break it | no | | |
| 5 — Pay a friend | no | | |

## 8. Known issues and limitations

- Gate 0 items unchecked: live RPC CORS, Adena signing from our page, session keys on testnet/mainnet, block time, @name lookup function, exact testnet RPC URL and app realm paths (PRD §16).
- Adena pop-up shows raw ugnot and has a mouse-only "Hold" button after edits (from its source code, not a live test).
- Not tested with blind users.

## 9. Handoff notes (for the next agent or model)

- **Read first:** `CLAUDE.md`, PRD §0 and the active phase, then this file.
- **Branch:** `main` · **Uncommitted work:** none
- **Env vars (all public, client only):** `VITE_GNO_TESTNET_RPC`, `VITE_GNO_MAINNET_RPC`, `VITE_EARSHOT_REALM_PATH`, `VITE_DEMO_ADDRESS`
- **Watch out for:** never add the Solana repo as a remote; copy without `.git`.
- **Source to copy from:** `github.com/london160771/earshot` (public). Earlier realm: `docs/reference/gate6/earshot.gno`.

## 10. Build log

Newest first. One line per phase or meaningful change.

- **2026-12-15** — docs: PRD, CLAUDE, PROJECT_STATE, ROADMAP, README, REAL_VS_MOCKED pushed as `26296d6`.

## 11. Manual tasks for Adesope

Planned list: `ROADMAP.md` §5. Open now:

- [x] **M1 — Create the repo.** Done 2026-12-15: github.com/london160771/earshot-gno. The docs are already in it.
- [ ] **M2 — Adena + testnet GNOT** (not blocking until Phase 2). Guide comes from the agent in Phase 0.
