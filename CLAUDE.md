# CLAUDE.md — Earshot on Gno

> Single rules file for every agent. Point to PRD sections, don't copy them.
> Codex reads AGENTS.md by default, so start Codex prompts with "Read CLAUDE.md and PRD.md first."

## 1. What this is

**Earshot on Gno** — a Gno wallet you can talk to. It reads simple Gno apps out loud, turns each app's own action list into a spoken menu, and lets you pay people by contact name or @name, with every action read back and confirmed twice before Adena signs.
Tagline: **Gno made the code readable. Earshot makes the apps hearable.**
Hackathon: Gnome Tavern (DoraHacks, Gno.land). **Screening cutoff: Wed 16 Dec 2026, 2:00 AM WAT** (testnet build + rough entry, for free mainnet GNOT). **Official deadline: Fri 18 Dec 2026, 2:00 AM WAT.** Internal cutoffs: rough entry Tue 15 Dec 10:00 PM WAT; final Thu 17 Dec 8:00 PM WAT.

Memorable flow: `LISTEN → HEAR WHAT YOU CAN DO → SAY IT → HEAR IT BACK → CONFIRM TWICE`
Core guarantee: **Nothing is signed until you have heard the full action, including any GNOT it sends, and said yes twice.**

## 2. Hard rules for this repo (never break)

- **Never touch the Solana Earshot repo** (`github.com/london160771/earshot`) or its Vercel/Render deploys. You may clone it read-only into a temp folder to copy files. Never commit, push, open a PR, change settings, or add it as a git remote in this repo. Copy files without its `.git` folder.
- **No AI, no LLM, no API keys. No backend server, no database.** Browser speech, Gno RPC reads, Adena signing.
- **Gno code stays in its own folders:** `gno/` (realm) and `client/src/gno/` (web code). This keeps a later merge with the Solana app easy. No merge now.
- **Multi-user product, not a demo.** Anyone connects their own Adena wallet and gets their own contacts, requests, history and cap, keyed by their own address in the realm. Build and test every feature for many people at once (PRD §0, INV-11, INV-12).
- **Agents never deploy, never submit, never spend.** Adesope deploys the realm, sets up Vercel, gets GNOT and submits on DoraHacks.

## 3. Source of truth

One source of truth for requirements: **`PRD.md`**. Read in this order before any work:
1. `PRD.md` — §0, then the section for the active phase (§27) plus §10, §11, §14.
2. `PROJECT_STATE.md` — what is actually done right now.
3. The code. The repo is the final truth for what exists.

Rules:
- Cite the PRD section you are building against. Never re-derive requirements from memory.
- **The PRD is corrected by evidence.** If the Gno RPC, a realm, Adena or a browser behaves differently from the PRD, fix the PRD, log it in PRD §16 with raw evidence (command, output, versions), then continue.
- If a request conflicts with the PRD, update the PRD first. Never silently change scope.

## 4. Resolved decisions — do not re-litigate

See **PRD §16**. Key ones: separate Gno-only repo; no AI; no backend; voice browser limited to simple apps (GnoSwap out); reuse of Solana Earshot is allowed and must be disclosed; no invented blind users or testimonials.

## 5. Commands

Run from the repo root. Phase 0 sets these up; keep this list in sync with `package.json`.

```bash
npm install                     # install (client workspace)
npm run dev                     # app locally (Vite)
npm test                        # Vitest
npm run lint                    # ESLint + Prettier, zero warnings
npm run build                   # production build of the client
npm run verify                  # lint + test + build — THE gate for the app
npm run test:realm              # gno test ./gno/r/earshot/ — THE gate for the realm (needs the gno binary, see §8)
```

## 6. Scope

- Requirements and priorities: **PRD §10** and **§26**. Screens: **PRD §21**. Chain contract: **PRD §14**. Nothing extra.
- New ideas go to `ROADMAP.md` §2, never into the build.
- One feature that fully works beats two half-features.

## 7. Invariants

All in **PRD §11** (INV-1 to INV-10, action state machine, error codes, grammar, page cleanup). Always:
- **Fail closed.** Unknown page, action, input or amount → ask again. Never guess.
- GNOT money math in ugnot as BigInt. No floats. Speech words are made at the edge.
- **INV-2:** no Adena request without the full read-back + two confirmations after it.
- **INV-3:** the parser is deterministic. No LLM.
- **INV-4:** every read-back says the GNOT sent, even zero.
- **INV-6:** screen reader mode never calls `speechSynthesis`; output goes to ARIA live regions.
- **INV-8:** the voice browser opens only realms in `client/src/gno/apps.js`.
- **INV-11:** realm writes use the caller's address only; nobody can touch another person's contacts or pay a request not addressed to them. **INV-12:** history capped at 50 lines per address; requests found by per-address index; no loop over all users.
- Structured errors only: `{ code, message, retryable, nextAction }`. Realm panic codes map to plain spoken sentences.

## 8. Framework gotchas (check before using an API)

- **Gno is not Go and not your training data.** Use the installed `gno` version. Gno 0.9 uses "crossing" functions: exported realm functions take `cur realm` first; the caller is `cur.Previous().Address()`; coins attached to a call come from the origin send. Read `docs/reference/gate6/earshot.gno` (passed locally with gno commit 7bba385) and the gno docs before changing patterns.
- Install gno for realm tests: `git clone https://github.com/gnolang/gno && cd gno && make install.gno` (needs Go). If the cloud can't reach `rpc.gno.land`, realm tests still run offline with `gno test`; if a std test helper is missing offline, copy the needed `testutils` package locally the way `gate6/` did.
- **RPC (confirmed Gate 0, PRD §16):** chain reads are JSON-RPC POST `abci_query` with `path` (`vm/qrender` data `pkg:path`, `vm/qfuncs`/`vm/qdoc` data `pkg`, `vm/qeval` data `pkg.Expr()`, `bank/balances/<addr>` empty data, `vm/qpaths` prefix) and base64 `data`; answer in `result.response.ResponseBase.Data` (base64) or `.Error`/`.Log`. Testnet: chain `onyx-1`, `https://rpc.onyx.testnets.gno.land`. Mainnet: chain `gnoland-1`, `https://rpc.gno.land`. Both send `Access-Control-Allow-Origin: *`. Block time ≈ 4.0 s testnet, 3.5 s mainnet.
- **gnoweb pages send no CORS header.** Use the RPC, not gnoweb, from the browser.
- **Adena:** injected as `window.adena` (Chrome extension). Confirm method names (`AddEstablish`, `GetAccount`, `GetNetwork`, `SwitchNetwork`, `DoContract` with `/vm.m_call`) against Adena's current docs or source before coding. Adena shows amounts as raw ugnot; editing args in its pop-up turns Approve into a mouse-only "Hold" button. Earshot tells users not to edit in the pop-up.
- **Session keys** exist in gno source (gnokey PR #5614) and Adena; whether testnet/mainnet accept them is unchecked (PRD §16 Gate 0 item 3).
- Mainnet package paths are permanent. Deploy cost is about 100 ugnot per byte.
- Web Speech: recognition works in Chrome/Edge/Safari, not Firefox or Brave; needs network. Voices load async (`voiceschanged`).
- Vite: `VITE_` env vars ship to the browser. Only public values (RPC URLs, realm path, demo address) go there.
- React 19: no `Date.now()` / `Math.random()` during render.

## 9. Code quality

- No comments in JS. Names and structure explain the code. (Gno exported functions DO get plain-English doc comments, because Earshot reads them aloud — PRD §14.)
- Small, single-purpose files; split past ~200 lines.
- Pure core (`client/src/core/*`, `client/src/gno/speak/*`, `client/src/gno/menu/*`), effects at the edges (speech, RPC, Adena).
- No dead code, no TODOs, no magic numbers. Remove Solana code fully; don't leave it switched off.
- Plain CSS. **No Tailwind.** Pin dependency versions exactly. Avoid new dependencies; plain `fetch` is enough for the RPC.
- Zero lint warnings. Tests for every pure unit, every invariant, every error code path. Keep axe tests.

## 10. Phase workflow — continuous build in the cloud

You work in a **cloud environment** and build **continuously**, one phase at a time, in PRD §27 order. Adesope's standing instruction.

**For each phase:**
1. Name the phase, list its acceptance criteria (PRD §27), inspect current code, plan the smallest change.
2. Build only that phase.
3. Verify: run `npm run verify` (and `npm run test:realm` when the realm changed) and read the real output (don't pipe to `tail`; it hides the exit code). Run the axe tests. Take a 390px screenshot if a browser is available.
4. **Check the phase against the docs:** does what you built match PRD §27 for this phase and the PRD sections it cites? If yes: update `PROJECT_STATE.md`, **commit and push to GitHub** (§13), then **start the next phase straight away** without waiting.
5. If it doesn't match: fix it. Never move on with a failing phase. Never mark Done what wasn't verified.

**Stop ONLY when Adesope must do something by hand.** The planned manual stops are listed in `ROADMAP.md` §5 (create the repo, Adena + testnet GNOT, realm deploys, Vercel, screen reader test, recording, DoraHacks).
- First check whether it really blocks you. If other phases can go on without it, add it to `PROJECT_STATE.md` §11 "Manual tasks for Adesope" and keep building.
- When you must stop, give a **very simple guide**: numbered steps, plain words, exact links, exact names of things to click, exactly what to paste where, and exactly what to send back to you when done. No jargon. One task at a time.

**Phase report** (short, in the `PROJECT_STATE.md` build log): files changed, tests run and real results, manual tasks added, limitations, next phase.

## 11. Demo and recording

- Demo script: **PRD §22**. Adesope records. When an act works, add "Act N is ready to record" to the manual task list.
- Keep `/try` working at all times — judges may not have Adena.
- Keep the break-it lab (PRD §18) working at all times.
- Fixture checks (PRD §19) must always produce their exact expected output.

## 12. Models and review checkpoints

- Default implementation: Sonnet 5.5 (High). Use Opus 5.5 for architecture choices, hard bugs and reviews.
- Run an Opus review at **Checkpoint A** (after Phase 1, the realm), **Checkpoint B** (after Phase 4, before the rough entry) and **Checkpoint C** (before the mainnet deploy). Fix what it finds, then continue. These are not stops for Adesope.

## 13. Git

- **Commit and push to `main` after each phase that passes** its acceptance criteria and `npm run verify`. Push to the `earshot-gno` remote only.
- Plain conventional messages: `feat(phase-2): hear your wallet on Gno`, `fix:`, `docs:`, `test:`.
- Never commit secrets or `.env` files. `.env.example` only, with names and no values.
- Never force-push, rewrite history or use destructive git commands.
- Put the commit hash in `PROJECT_STATE.md`.

## 14. Honesty rules (these ARE the product)

- Never fabricate balances, transactions, tx hashes, test counts, screenshots, users or testimonials.
- No invented blind users or quotes. README says: "Designed from published research with blind users. Not yet tested with blind users."
- The story's sources (Staffen, McGee, ACM CHI 2023) keep `[link to verify]` placeholders until Adesope adds verified links. Never invent a URL.
- Banner must match reality: `REAL · GNO TESTNET`, `REAL · GNO MAINNET` or `TRY IT · READ-ONLY`.
- README says plainly what came from Solana Earshot and what is new for Gnome Tavern.
- Keep `REAL_VS_MOCKED.md`, PRD §17, the UI and the README in agreement. Report test counts only after they pass.

## 15. Deadline discipline

- After Tue 10:00 PM WAT: rough entry fixes only until Adesope has submitted it.
- After Thu 8:00 PM WAT: no new features — broken links, README, final checks only.
- After Fri 18 Dec 2:00 AM WAT: no feature commits; keep the app live.

## 16. Definition of done

A phase is done when its PRD §27 acceptance criteria pass, `npm run verify` passes, `PROJECT_STATE.md` is updated, and the commit is pushed. Project checklist: **PRD §30**.
