# PROJECT_STATE — Earshot on Gno

> Where the project actually stands right now. A progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase, before committing. Only write what was verified — never what "should" work.
> If this file and the repo disagree, the repo wins. Fix this file.

**Last updated:** 2026-12-15 WAT · **By:** Claude (Phase 7 mainnet prep) · **Commit:** see §10

---

## 1. Right now

- **Active phase:** Phase 7 — mainnet. Rough entry submitted (M8, 15 Dec ~10:30 PM WAT).
- **Status:** Realm fixes R1–R3 done and tested; `/deploy` can target mainnet. Waiting on M9 (free mainnet GNOT expected ~1 PM Wed 16 Dec if screening passed, then deploy).
- **Next step:** Adesope: M9. Then the agent sets the mainnet realm path in `client/src/gno/networks.js` (this turns on the Settings network switch), checks it on chain, and fills the README / REAL_VS_MOCKED mainnet links.
- **Blocked by:** nothing.

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Review checkpoint |
|---|---|---|---|---|
| 0 — New repo + strip Solana + Gate 0 | Done | 2026-12-15 | see §10 | — |
| 1 — Realm on testnet | Done (tests); deploy is M4 | 2026-12-15 | see §10 | A (self-review done) |
| 2 — Listen + Adena + Try it | Built; live Adena check is manual | 2026-12-15 | see §10 | — |
| 3 — Pay: contacts, send, ask, requests | Done; add contact + send run on testnet | 2026-12-15 | see §10 | — |
| 4 — Voice browser on the quest board | Done; quest taken by voice on testnet | 2026-12-15 | see §10 | B |
| Rough entry (Tue 10 PM WAT) | Docs ready; waiting on M2, M5, M4, M6a, M8 | 2026-12-15 | see §10 | B done |
| 5 — More apps + @names | Built; Journey D on testnet is manual | 2026-12-15 | see §10 | — |
| 6 — Daily cap with a session key | Skipped (Adesope's choice) | 2026-12-15 | see §10 | — |
| 7 — Mainnet, docs, video, final entry | Realm fixes R1–R3 + mainnet-ready client done; deploy is M9 | 2026-12-15 | see §10 | C (before M9) |

Never mark a phase Done until its PRD acceptance criteria pass.

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate (app) | `npm run verify` | exit 0; lint clean; 343 tests passed; build OK | 2026-12-15 |
| Realm tests | `npm run test:realm` | exit 0; 12 tests pass (gno master 62954e819); `gno lint` and `gno fmt -diff` clean | 2026-12-15 |
| UI at 390px | screenshot | `/gate` and `/apps` at 390px in headless Chromium, live testnet data | 2026-12-15 |
| Fixtures (PRD §19) | `npm test` | quest board render → speech snapshot; qfuncs + qdoc → menu snapshot; both pass | 2026-12-15 |

## 4. What works (verified)

- Gno-only copy of the Solana Earshot client builds and passes `npm run verify`. No server, no Solana, Jupiter or CoinGecko code.
- Speech modes, announcer, voice input, parser engine (control, choose, car mode), shortcuts, skip link, theme, Car mode, Settings, Docs shell, PWA, axe tests kept.
- `client/src/gno/rpc.js` reads `vm/qrender`, `vm/qfuncs`, `vm/qdoc`, `vm/qeval` and bank balances straight from the Gno RPC (unit tested with a fake fetch).
- Realm `gno/r/earshot/` (PRD §14): AddContact, RemoveContact, Send, Ask, PayRequest, ContactList, OpenRequests, Render (intro page + per-address page). New-contact wait 150 blocks, user-only guard on money functions, history capped at 50, per-address inbox. Tests cover every refusal, happy send/ask/pay with balances, exact Render text, the guard from a code realm, and a three-user test. Not deployed.
- Hidden `/deploy` page uploads the realm with Adena (`/vm.m_addpkg`) under the owner's address. Unit tested with a fake Adena; never run live.
- Listen: K connects Adena (switches to the app network if needed), W reads GNOT balance and your Earshot page, in screen reader mode (live region) and built-in voice. Tested with a fake Adena and fake RPC.
- `/try`: read-only, no wallet; reads any pasted address (or `VITE_DEMO_ADDRESS`). Checked live in headless Chromium against testnet at 390px: "You have 50086 point 8 3 5 9 7 4 GNOT." for a public testnet address.
- Page cleanup (`client/src/gno/speak/`): headings to sentences, links and images dropped, g1 addresses to @name or "address ending x x x x", ugnot/GNOT in words, UTC times to local time, tables to a count, a short summary. Quest board fixture snapshot (PRD §19).
- Pay (`/pay`): contacts, send, ask, requests by voice or typing. Reads contacts and requests with `vm/qeval ContactList/OpenRequests` (string format checked live on testnet). Every action goes through the PRD §11 state machine: full read-back with the GNOT sent (even zero), two confirms at least 400 ms apart, then one Adena `/vm.m_call`. Escape cancels. Unknown contact, paid request, bad name/address and too-little balance are refused before Adena opens; realm panics (NEW_CONTACT_WAIT, WRONG_AMOUNT, …) are spoken. Tested with a fake Adena and fake RPC (journeys A and C, break-it rows 1–6, axe on a live read-back). Never run on the real chain yet (M3).
- Apps (`/apps`, also on `/try`): A lists apps (Earshot + Tavern quest board; anything else is `app_not_allowed`), P reads the cleaned page, D reads a numbered menu built from the app's own `vm/qdoc` (crossing functions only, source order, `cur` hidden) checked against `vm/qfuncs`. "number N" asks each input by type (whole number, yes/no, text, g1 address), asks for GNOT when the doc says GNOT is attached, then the same read-back + two confirms + one Adena call. Escape or "cancel" stops at any question. Checked live on testnet in headless Chromium (open, page, menu; Try refuses to sign). The signed take-quest is manual (M6a).
- Hidden `/gate` page fetched the real quest board from testnet in a browser (Gate 0 item 1 PASS, PRD §16).
- Earlier local test (before this repo): `docs/reference/gate6/` — an early Earshot realm passed `gno test` on 2026-12-14 with gno commit 7bba385: new-contact wait, unknown name, wrong amount, wrong asker and paying twice all refused; Render printed plain sentences. Not deployed anywhere.

## 5. Real vs mocked right now

See `REAL_VS_MOCKED.md`. Short version: nothing is built or deployed yet.

## 6. Live proof

| Item | Value |
|---|---|
| Live app (Vercel) | https://earshot-gnoo.vercel.app |
| Network | Gno testnet (onyx-1) |
| Testnet realm path | `gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot` (tx `c04074cb4fa800d8e7c7774688414ead40388927d477d0ae4277e168ef8dee35`, height 1880395; page reads live) |
| Mainnet realm path | none yet |
| Real transactions | Deploy realm `c04074cb…dee35`; AddContact `a295af7a…4f05`; Send 1 GNOT by voice `f6c673af…8b9e`; Accept quest 2 by voice `76d09bb1701cafec5230059b3307a9b6beffd1f218b8e4180fc8a920bda05354` |

## 7. Demo recordings (PRD §22)

| Act | Recorded? | File / link | Date |
|---|---|---|---|
| 1 — The wall | no | | |
| 2 — Gno is different | no | | |
| 3 — Real action (take a quest) | no | | |
| 4 — Break it | no | | |
| 5 — Pay a friend | no | | |

## 8. Known issues and limitations

- Gate 0 items 2 (Adena signing from our page) and 3 (session keys on testnet) are manual (M3). Items 1, 4, 5, 6 passed and are recorded in PRD §16 with raw output in `docs/gate0/EVIDENCE.md`.
- CSS still has some rules for removed Solana panels; harmless, to prune.
- Adena pop-up shows raw ugnot and has a mouse-only "Hold" button after edits (from its source code, not a live test).
- Not tested with blind users.
- Review 2026-12-15 (`docs/reviews/2026-12-15-wallet-security.md`): R1–R3 and C1 fixed. C2, C3 open (low). The testnet realm is the older build (no request cap, no `DeclineRequest`); paths are permanent, so only mainnet gets the fixes.
- Mainnet has no Tavern quest board or Tavern Bets (checked `vm/qpaths` on gnoland-1, 15 Dec), so on mainnet the app list is Earshot and Gno names only.

## 9. Handoff notes (for the next agent or model)

- **Read first:** `CLAUDE.md`, PRD §0 and the active phase, then this file.
- **Branch:** `main` · **Uncommitted work:** none
- **Env vars (all public, client only):** `VITE_GNO_TESTNET_RPC`, `VITE_GNO_MAINNET_RPC`, `VITE_EARSHOT_REALM_PATH`, `VITE_DEMO_ADDRESS`
- **Watch out for:** never add the Solana repo as a remote; copy without `.git`.
- **Source to copy from:** `github.com/london160771/earshot` (public). Earlier realm: `docs/reference/gate6/earshot.gno`.

## 10. Build log

Newest first. One line per phase or meaningful change.

- **2026-12-15 Phase 7 mainnet prep** — (commit `e53c261`) Realm: at most 20 open requests per person (`INBOX_FULL`) and one open request per asker (`ALREADY_ASKED`); new `DeclineRequest(id)` lets the person asked clear one (tells the asker, frees the slot); `AddContact`, `RemoveContact`, `Ask`, `DeclineRequest` refuse any attached coin (`NO_GNOT_HERE`); `Send` / `PayRequest` refuse any coin but ugnot (`ONLY_UGNOT`). New codes spoken (errors.js), PRD §11/§14 updated. Client: `/deploy` has a testnet / mainnet picker (switches Adena to the chosen chain); Settings shows a network switch once both networks have a realm path (stored in this browser, reloads); `VITE_EARSHOT_REALM_PATH` only overrides the build's default network. Checked live: gnoland-1 runs v1.0.0-rc.0 like onyx-1, uses the same `chain/runtime` imports, `r/sys/users.ResolveName` answers in the same format, address namespaces (`gno.land/r/g1…/…`) are deployable, storage price 100 ugnot/byte on both. Tests: `npm run test:realm` exit 0 (12 tests: decline, per-asker cap, inbox cap of 20, stray coins), `npm run verify` exit 0 (343 tests, incl. deploy-to-mainnet and network choice).
- **2026-12-15 Fix: request note after the amount** — Adesope chose to fix review item C1 now. Paying a request reads "…, sending N GNOT" before the asker's note, labelled "Their note, written by <name>", so a note can't pose as the amount. PRD §11 INV-4 updated; realm fixes R1–R3 added to PRD §27 Phase 7. `npm run verify` exit 0, 334 tests.
- **2026-12-15 Wallet on every page + review** — (commit `b1efe99`) Adesope asked to confirm the wallet stays connected on all pages and for a general and security review. The connection already lived above the pages; now it also survives a reload (remembered until Disconnect, restored with `GetAccount`, no Adena prompt), follows an account or network switch in Adena (`On('changedAccount'/'changedNetwork')`, cancels anything waiting), and signing fails closed with the new `wallet_changed` code if Adena's address differs from the read-back's. Tests: `walletSession.test.jsx` (every page, reload, disconnect, switch before sign, switch event) + Adena unit tests. `npm run verify` exit 0, 333 tests. Findings in `docs/reviews/2026-12-15-wallet-security.md`.
- **2026-12-15 Phase 3 verified on testnet** — Adesope saved `mum` and sent 1 GNOT by voice. Hashes found on chain by scanning blocks for his address (AddContact `a295af7a8dd55975f0e0f7c1faaa229c81757ba30c47a40352f20249f71b4f05`, Send `f6c673afca061c526da3b2891ac2b2e042ba3d0f972a7883d985a975f6b88b9e`); the realm page reads it back. Sidebar scrollbar hidden (it showed at his zoom).
- **2026-12-15 Sidebar wallet** — Adesope asked: sidebar no longer scrolls away on desktop (sticky, full height; checked scrollY 600 → sidebar top 0); Connect Adena button in the sidebar; when connected it shows `g1…` + last 4 with a Disconnect button (also "disconnect" by voice). Adena has no dApp disconnect call, so Earshot forgets the address and clears pay data, and says how to remove the site in Adena. Screenshots at 1440 and 390 px. `npm run verify` exit 0.
- **2026-12-15 Fix: Enter after a Pay form** — Adesope found that after Add contact, Enter didn't confirm (focus stayed in the form, so Enter re-submitted it). Pay forms now move focus to the command box, where Enter confirms. Test added (fails without the fix). `npm run verify` exit 0, 321 tests.
- **2026-12-15 Phase 4 verified on testnet** — Adesope took quest 2 by voice (tx `76d09bb1701cafec5230059b3307a9b6beffd1f218b8e4180fc8a920bda05354`, height 1880752). Checked on chain: board shows it taken by his address. Phase 4 acceptance met.
- **2026-12-15 Realm live on testnet** — Adesope deployed `gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot` (tx `c04074cb4fa800d8e7c7774688414ead40388927d477d0ae4277e168ef8dee35`). Verified on chain from the cloud. Set as the testnet default realm in `networks.js` (env still overrides). README and REAL_VS_MOCKED links added.
- **2026-12-15 Deploy fix** — M4 failed in Adena with `/vm.InvalidPkgPathError`. Cause: the package files were not sorted by name; the chain requires it (PRD §16, reproduced with gno's `ValidateMemPackage`). `/deploy` now sends `earshot.gno` then `gnomod.toml`; test asserts sorted order. M2 done: owner address `g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s`.
- **2026-12-15 Live link** — https://earshot-gnoo.vercel.app checked in headless Chromium at 390px: `/try` opened the quest board and read its menu from testnet; CSP allows the RPC; no console errors. README links added.
- **2026-12-15 Vercel fix** — First Vercel build failed: "No workspaces found: --workspace=client" (the project's Root Directory was `client/`, reproduced locally by running `npm ci` and `npm run build -w client` from `client/`). Added `client/vercel.json` and changed the build command to `npm run build`, so both Root Directory settings build (checked both from a fresh copy). A test keeps the two configs in sync. `npm run verify` exit 0, 320 tests.
- **2026-12-15 Phase 6 skipped** — Adesope chose no daily cap for now. Settings shows "Daily cap: not available yet" (tested); README, REAL_VS_MOCKED and PRD §16/§17 agree.
- **2026-12-15 Gate 0 item 3** — Session keys are live on testnet and mainnet (query evidence in PRD §16); Adena accepts `MsgCreateSession` from dApps. Phase 6 waits on Adesope's choice of who holds the session key (PRD §16). No code changed.
- **2026-12-15 Phase 5** — (commit `e4b002b` pushed with a Prettier warning in one guide file; fixed in the next `fix:` commit, verify then exit 0) Tavern Bets and Gno names (`r/sys/users`, read-only, PRD §16) in `apps.js`; GNOT question for functions whose doc says GNOT/ugnot is attached; `gno/names.js` resolves @names with `ResolveName` (format checked live); "add contact Ada at @ada" (or spoken "at ada") reads back "@ada, address ending …"; unknown name → `unknown_name` before Adena. Menu notes now read the first sentence with camelCase words split. Tests: `npm run verify` exit 0, 318 tests (names parsing, Journey D, bet with GNOT, read-only app, Tavern Bets menu snapshot). Live testnet read of Tavern Bets menu and r/sys/users page, no console errors. Limitation: @name works for adding contacts only; pages still say "address ending" (reverse lookups would cost one RPC call per address). Next: Phase 6 needs Gate 0 item 3 (session keys), which is manual (M3).
- **2026-12-15 Checkpoint B + rough-entry docs** — Self-review by Opus 5.5 of Phases 2–4 against INV-1..12: fixed a second action starting while Adena is still open (now refused and spoken, tested), removed unused `isAllowedPath`. README and REAL_VS_MOCKED now say only what is built (@name and the daily cap marked planned). PRD §16 notes the menu order. `npm run verify` exit 0, 299 tests. Next: Adesope's manual tasks for the rough entry; Phase 5 after.
- **2026-12-15 Phase 4** — (commit `2d58264`) `gno/menu/` (words, inputs, buildMenu, menuText, planCall), `apps.js` list + `findApp`, `appIntents.js` grammar, `useBrowser`, Apps screen and panels (also on Try it), A/P/D keys, guide section. Fixtures `questboard.qdoc.json` / `.qfuncs.json` copied from `docs/gate0` (prettier-ignored, byte exact). Tests: `npm run verify` exit 0, 298 tests (menu snapshot, input typing, read-back, Act 3 journey with INV-2, break-it 7, Escape/cancel mid-question, Try refusal, axe). Live testnet check of open/page/menu at 390px, no console errors. Manual: M6a. Limitation: @name inputs come in Phase 5; menu order is source order, so Accept quest is number 2. Next: rough entry.
- **2026-12-15 Phase 3** — (commit `521e9a6`) `core/action/stateMachine.js`, pay grammar (`payIntents.js`), `gno/pay/` (chainData, plans, speakLists, agoWords), `useAction`, `usePay`, Pay screen panels, S and Q keys, Pay voice examples and guide. Tests: `npm run verify` exit 0, 239 tests (state machine, plans and refusals, qeval parsing, pay grammar fixture cases, pay journeys with INV-2 check, break-it rows 1–6, axe). Manual task M6b added (Acts 4–5). Limitation: testnet run needs M2+M4; low-confidence speech on a money command asks again. Next: Phase 4.
- **2026-12-15 Phase 2** — (commit `0a89d93`) `useWallet` (gno/hooks), WalletPanel, TryAddressForm, speak/ (gnot, address, time, cleanPage), W and K keys, wallet grammar. Fixtures copied to `client/test/fixtures/`. Tests: `npm run verify` exit 0, 168 tests. Live `/try` read checked against testnet. Limitation: the live Adena connect is only tested with a fake until M2; the Earshot page reads "realm path is not set" until M4 gives the path. Next: Phase 3.
- **2026-12-15 Phase 1** — (commit `9d6386b`) Realm finished per PRD §14 (RemoveContact, `IsUserCall` guard, intro page, plain doc comments, ContactList/OpenRequests reads, NewContactWait 150 from Gate 0). Tests: `npm run test:realm` exit 0 (8 tests), `gno lint` clean. Added `client/src/gno/adena.js`, `realmPackage.js` and hidden `/deploy` so the deploy is clicks in Adena, no terminal. `npm run verify` exit 0, 132 tests. PRD §11 and §14 updated with new codes (BAD_ADDRESS, BAD_AMOUNT, USER_CALLS_ONLY) and reads. Checkpoint A: self-review by Opus 5.5 in this session (fixed: rune-safe notes, markdown stripped from notes, paid requests leave the inbox). Next: Phase 2.
- **2026-12-15 Phase 0** — (commit `18959c8`) Copied the Solana Earshot client (no `.git`), removed server, Solana wallets, Jupiter, CoinGecko, charts, radio, alerts, brief, RWA, share. Root `package.json` with `client` workspace only and `test:realm`. `vercel.json` without the Render rewrite, CSP `connect-src` limited to the two Gno RPC hosts. Added `client/src/gno/` (networks, rpc, errors, base64, apps) and hidden `/gate`. Realm copied from gate6 into `gno/r/earshot/`. Tests: `npm run verify` exit 0, 121 passed. Gate 0 items 1, 4, 5, 6 recorded in PRD §16. Manual tasks M2, M3 added. Next: Phase 1.
- **2026-12-15** — docs: PRD, CLAUDE, PROJECT_STATE, ROADMAP, README, REAL_VS_MOCKED pushed as `26296d6`.

## 11. Manual tasks for Adesope

Planned list: `ROADMAP.md` §5. Open now:

- [x] **M1 — Create the repo.** Done 2026-12-15: github.com/london160771/earshot-gno. The docs are already in it.
- [x] **M2 — Adena + testnet GNOT.** Done 2026-12-15: `g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s`.
- ~~M2 guide~~ (not blocking yet; needed for the Phase 3 testnet runs).
  1. In Chrome, open https://www.adena.app and click the button to add Adena to Chrome.
  2. Open Adena, choose **Create new wallet**, and write the seed phrase on paper. Use this wallet only for testing.
  3. In Adena, click the network name at the top and pick **Onyx** (this is the Gno testnet, chain id `onyx-1`).
  4. Copy your address (starts with `g1`).
  5. Open https://faucet.gno.land, pick the Onyx / testnet faucet, paste your address and ask for GNOT.
  6. Send me: your `g1…` address. Nothing else (never the seed phrase).
- [x] **M5 — Put the app online with Vercel.** Done 2026-12-15: https://earshot-gnoo.vercel.app (checked from the cloud: `/try` read the live quest board page and menu, `/apps` deep link loads, no console errors).
- ~~M5 guide~~ (do after M2; needed for M4 and the rough entry).
  1. Open https://vercel.com/new and sign in with GitHub.
  2. Find **earshot-gno** in the list and click **Import**. (A new project. Do not touch the Solana one.)
  3. Leave every setting as it is (Vercel reads `vercel.json`). Click **Deploy**.
  4. When it finishes, copy the link (it ends in `.vercel.app`).
  5. Send me: the link.
- [x] **M4 — Deploy the realm to testnet.** Done 2026-12-15: `gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot`, tx `c04074cb4fa800d8e7c7774688414ead40388927d477d0ae4277e168ef8dee35`. Verified: tx at height 1880395 with no error; `vm/qrender` returns the intro page; `vm/qeval ContactList` answers.
- ~~M4 guide~~ (do after M2 and M5; blocks the Phase 3 testnet runs).
  1. In Chrome with Adena open on **Onyx**, go to your Vercel link and add `/deploy` to the end, for example `https://earshot-gno.vercel.app/deploy`.
  2. Click **Connect Adena** and approve in Adena.
  3. Check that the page shows a package path that starts with `gno.land/r/g1` and ends with `/earshot`.
  4. Click **Deploy to Gno testnet**. Adena opens. Do not edit anything. Click **Approve**.
  5. Wait for "Deployed". Send me: the **Realm path** and the **Transaction hash** shown on the page (or the exact error text if it fails).
- [ ] **M3 — Gate 0 items 2 and 3.** Item 2 (Adena signs from our page) is proven by M6 step 3. Item 3 (session keys): only if Adena shows a "session" option somewhere, tell me where; otherwise skip.
- [x] **M6a — Take a quest by voice.** Done 2026-12-15: Accept quest 2 on the Tavern quest board, tx `76d09bb1701cafec5230059b3307a9b6beffd1f218b8e4180fc8a920bda05354` (height 1880752, no error); the board now shows quest #2 taken by `g189gpd7…uy92s`. **Act 3 is ready to record** (the board has no open quests left: post one from a second account first, then take it).
- ~~M6a guide~~ (needs only M2 and M5; the quest board is already on testnet; gives the Phase 4 tx hash and Act 3).
  1. Open your Vercel link in Chrome, with Adena on **Onyx**. Press K and approve.
  2. In the command box type `open quest board` and press Enter. Then type `what can i do` and press Enter.
  3. Type `number 2` (Accept quest), press Enter. When asked for the quest id, type the number of an **open** quest you hear on the page (on Dec 15 it was quest 2), press Enter.
  4. Listen to the read-back. Press Enter, then Enter again. Approve in Adena without editing.
  5. Send me: the transaction hash shown under "Hear it back" (or the exact words Earshot said if it fails).
  6. Then Act 3 is ready to record.
- [ ] **M9 — Deploy the realm to Gno mainnet** (after free mainnet GNOT arrives; before Thu 8 PM WAT). Guide:
  1. Check your address has GNOT on Gno mainnet (`gnoland-1`). The code costs about 1 GNOT in storage (100 ugnot per byte), plus a fee; having 5 GNOT leaves a safe margin. The deploy page asks Adena to switch to mainnet for you.
  2. Open https://earshot-gnoo.vercel.app/deploy in Chrome.
  3. Under **Deploy to**, pick **Gno mainnet (gnoland-1)**.
  4. Click **Connect Adena** and approve. Check the package path is `gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot`.
  5. Click **Deploy to Gno mainnet**. Adena opens. Do not edit anything. Click **Approve**. This path is permanent.
  6. Send me: the **Transaction hash** shown on the page (or the exact error text).
- [x] **M8 — Rough entry** (submitted 15 Dec) (after M5 and M6a; before Tue 10:00 PM WAT). Record a short screen video of `/try`: press A, open quest board, P, D (and Act 3 if M6a worked). Submit the DoraHacks BUIDL with the repo link, the Vercel link and the video. I'll write the short description text for you when you're ready.
- [x] **M6b — First voice payment on testnet.** Done 2026-12-15: AddContact `mum` tx `a295af7a8dd55975f0e0f7c1faaa229c81757ba30c47a40352f20249f71b4f05` (height 1880831), Send 1 GNOT to mum tx `f6c673afca061c526da3b2891ac2b2e042ba3d0f972a7883d985a975f6b88b9e` (height 1881582, no error). Realm page for the owner reads "You sent 1 GNOT to mum." **Acts 4–5 ready to record** (Act 5's request flow still unrun live).
- ~~M6b guide~~ (after M4; gives the Phase 3 tx hashes and Acts 4–5).
  1. In Adena, click your account name, then **Add account** to make a second account (call it Mum). Copy its `g1…` address. Switch back to your first account.
  2. Open your Vercel link and go to **Pay**. Press K and approve Adena.
  3. In **Add a contact**, type the name `mum` and paste Mum's address. Click **Add contact**. Press Enter twice, then approve in Adena without editing.
  4. Wait 10 minutes (new contacts must wait).
  5. In the command box type `send 1 GNOT to mum` and press Enter. Listen to the read-back. Press Enter, then Enter again. Approve in Adena.
  6. Send me: the transaction hash shown under "Hear it back" for steps 3 and 5. If anything fails, send the exact words Earshot said.
  7. Then Acts 4–5 are ready to record.
