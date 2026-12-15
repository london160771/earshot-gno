# PRD — Earshot on Gno

**Gno made the code readable. Earshot makes the apps hearable.**

| | |
|---|---|
| **Status** | Final — build against this |
| **Version** | 1.0 |
| **Date** | 2026-12-15 |
| **Owner** | Adesope (Ayyoweb3) |
| **Hackathon / track** | Gnome Tavern (DoraHacks, run by Gno.land). No tracks. |
| **Screening cutoff (free mainnet GNOT)** | Wed 16 Dec 2026, 2:00 AM WAT (Dec 16, 01:00 UTC). Build must be live on testnet and the rough entry must pass first screening by then. |
| **Official deadline** | Fri 18 Dec 2026, 2:00 AM WAT |
| **Internal cutoffs** | Rough entry: Tue 15 Dec, 10:00 PM WAT. Final entry: Thu 17 Dec, 8:00 PM WAT. |
| **Links** | Repo: [ ] · Live app: [ ] · Testnet realm: [ ] · Mainnet realm: [ ] · Video: [ ] |

> **This file is the only source of truth for requirements.** Agents read the relevant section before building and cite it (e.g. "PRD §11"). The PRD is corrected by evidence: when the chain, Adena or a browser disagrees with it, fix this file and log it in §16.
> Use simple words. Every section must be specific enough to build and test against.

---

## 0. Ground rules for this repo (read first)

- **This is a new, separate repo (`earshot-gno`).** It starts as a copy of the Solana Earshot app (`github.com/london160771/earshot`), then becomes Gno only.
- **The Solana repo and its Vercel deploy must not be touched in any way.** Read it, copy files out of it, never commit, push, open a PR, change settings or add it as a git remote here. Adesope's words: "i don't want this to affect the solana build in any way".
- **No AI and no backend.** No LLM, no API key, no Express server, no database. The browser does speech in and out, reads the chain straight from the Gno RPC, and Adena signs. Adesope's words: "i ain't got no AI api key to use".
- **Multi-user product.** Earshot is for anyone on Gno, not one person and not a judge-only demo. Every person connects their own Adena wallet and gets their own contacts, requests, history and daily cap, all keyed by their own address in the realm. Two people use it to pay each other. Judges are just one more set of users (`/try`).
- **Gno code lives in its own folders** (`gno/` for the realm, `client/src/gno/` for web code) so the two apps can be merged later by copying folders and adding a network switch. No merge now.

---

## 1. One-line definition

Earshot is a Gno wallet you can talk to. It reads Gno apps out loud and lets you use them by voice, instead of fighting pop-ups and unlabelled buttons with a screen reader.

**Memorable flow (use it everywhere — code, UI, README, video):**

```
LISTEN → HEAR WHAT YOU CAN DO → SAY IT → HEAR IT BACK → CONFIRM TWICE
```

---

## 2. The story (the video's spine)

The approved story is in `STORY.md` (README uses it as is). Short version:

- **Act 1 — The wall.** A screen reader on a normal wallet reads "button, button, g1x7…". Blind people have used crypto for over a decade (Staffen 2014, Craig McGee, the ACM CHI 2023 survey) and every app was built pictures-first.
- **Act 2 — Gno is different.** Apps are text first, list their own actions on chain, people have @names, and spending can have a daily cap.
- **Act 3 — The real action.** "Open quest board." Earshot reads the page, then the menu. "Number one, quest 3." Read-back, two confirms, Adena signs. She hears "Done" and the short tx hash. The quest shows as taken on chain.
- **Act 4 — Break it.** "Send 50 GNOT to support", a contact saved a minute ago, is refused by the realm: "Support is a new contact. You can pay them after a short wait." Escape mid-flow: "Cancelled. Nothing was sent."
- **Act 5 — Pay a friend.** Mum asks for 2.5 GNOT for groceries; Ada hears it and pays by request number. The Earshot page on gno.land reads it all in plain sentences with no app at all.
- **Close.** "Gno made the code readable. Earshot makes the apps hearable."

---

## 3. Problem

**Tiny scenario:** A blind user wants to take a quest on a Gno quest board. A screen reader on the page hears a 40-character `g1…` address for every poster. The wallet pop-up reads the amount as "5000000ugnot" in an unlabelled box. If she edits anything, Approve becomes a 3-second mouse "Hold" button she can't press from the keyboard (Adena source, checked Dec 15).

**Why it happens:** wallets and apps are built as pictures and buttons first; a screen reader gets what's left. Nobody has filed an accessibility issue on Adena's GitHub (0 results), so nobody has tested it.

**Who feels it:** about 43 million blind and 295 million severely visually impaired people worldwide (source in the Solana Earshot PRD). Also anyone whose hands and eyes are busy (cooking, driving, walking).

---

## 4. Insight and core guarantee

**Insight:** You can't make every Gno app accessible one by one. But every Gno app already describes itself in text (its Render page) and lists its own actions on chain (`vm/qfuncs`, `vm/qdoc`). So one voice layer can work for any simple app on the day it goes live.

**Core guarantee:** **Nothing is signed until you have heard the full action, including any GNOT it sends, and said yes twice.**

---

## 5. The gap

**Ecosystem today:** gnoweb is already screen-reader friendly (skip link, labelled menus) and has an "Ask AI" button. gnomcp lets AI agents call realms. Adena signs.
**What's missing:** nothing on Gno speaks, listens, or guards spending by voice. 0 of 3,876 testnet + mainnet packages and 0 of ~874 recent Gno repos are voice or screen-reader work (checked Dec 14–15).

| Existing | What it owns | How we differ |
|---|---|---|
| gnoweb | Readable pages in a browser | We speak the page, turn actions into a spoken menu, and sign by voice |
| Adena | Signing | We use Adena to sign; we add read-back + two confirms before it opens |
| gnomcp | AI agents calling realms | No AI here; a person speaks, rules decide |
| Gnome Guard (this hackathon) | Personal vault limits | We guard new contacts and spoken payments; no overlap in the voice layer |

**We must not be:** an AI chatbot, another prediction market, a dashboard.

---

## 6. Users and jobs to be done

| User | Needs | Success looks like |
|---|---|---|
| Any Gno user (many at once) | Their own wallet, contacts, requests and limits, with nobody else able to change them | Connects Adena and is using their own data in under a minute |
| Blind / low-vision Gno user | Use Gno apps and pay people alone, with a screen reader or Earshot's own voice | Takes a quest and pays a friend without sighted help |
| Sighted hands-busy user | Talk instead of tap | Pays by voice while cooking |
| **Judge** | No signup, short instructions, honest limits, visible Gno use | Hears an app read aloud on `/try` in under 60 s without a wallet |

**Primary user story:** As a blind Gno user, I want to hear what an app says and what I can do there, then say what I want, so I can use it without sighted help.

---

## 7. Goals and non-goals

**Goals**
- **G1 (Real):** the realm runs on testnet and gnoland-1 mainnet; sends, asks, request payments and quest actions are real transactions.
- **G2 (Hearable):** 3–4 simple Gno apps are read aloud and usable by voice: Earshot's own realm, the Tavern quest board, Tavern Bets, `r/sys/users`.
- **G4 (Multi-user):** any number of people use the same realm at once; each one's contacts, requests, history and cap belong to their own address, and people pay and ask each other through it.
- **G3 (Safe):** read-back + two confirms on every signed action; new-contact wait enforced by the realm; daily cap by session key if the chain allows it (§16 Gate 0).

**Non-goals (this build will not):**
- Use any AI, LLM or API key.
- Run a backend server or database.
- Support GnoSwap or complex apps (tables of base units, token approvals, price math).
- Promise "every Gno app". We say "simple Gno apps".
- Touch the Solana Earshot repo or deploy.

---

## 8. Product principles

1. **Fail closed.** Unknown page, unknown action or unreadable amount → ask, never guess.
2. **Real over mocked.** Anything mocked is labelled (§17).
3. **Hear it before you sign it.** The read-back includes the realm, the action, every argument and the GNOT sent.
4. **Keyboard first, voice always.** Every action works by keyboard, by typed command and by voice.
5. **Honest about Solana.** Say plainly what existed before (Solana Earshot) and what is new for Gnome Tavern.

---

## 9. Core flow and user journeys

**End-to-end flow:**
1. Connect Adena (or open `/try` read-only).
2. "Open quest board" → Earshot fetches the Render page (`vm/qrender`), cleans it, reads a short summary first, then the page.
3. "What can I do?" → Earshot fetches actions (`vm/qfuncs`) and notes (`vm/qdoc`) and reads a numbered menu: "1, Accept quest: takes an open quest. 2, Complete quest…".
4. "Number 1" → Earshot asks each input by name, one at a time ("Which quest id?"). If the note mentions coins/GNOT/ugnot/wager/bet/deposit, it asks "How much GNOT to send with this? Say zero for none."
5. Read-back: "Accept quest on Tavern quest board, quest id 3, sending zero GNOT. Say confirm or press Enter, twice. Escape cancels."
6. Two confirms → Adena signs the `MsgCall` → Earshot reads "Done" + last 6 characters of the tx hash, or the plain error.

**Journey A — pay a contact:** "Send 5 GNOT to mum" → read-back ("5 GNOT to mum, saved 3 days ago, address ending 7xq4") → confirm twice → Adena → `Send("mum")` with 5 GNOT attached.
**Journey B — blocked:** "Send 50 GNOT to support" (saved a minute ago) → realm refuses `NEW_CONTACT_WAIT` → "Support is a new contact. You can pay them after a short wait. Nothing was sent."
**Journey C — ask and pay:** "Ask mum for 2.5 GNOT for groceries" → `Ask`. Mum hears "Ada asks you for 2 point 5 GNOT for groceries, request 4" → "Pay request 4" → read-back → confirm twice → `PayRequest(4, "ada")`.
**Journey D — add by @name:** "Add contact Ada at @ada" → Earshot resolves @ada through `r/sys/users` → reads back "@ada, address ending 9k2f" → confirm twice → `AddContact`.
**Journey E — no app at all:** open the Earshot realm page on gno.land with a screen reader; it reads plain sentences.

---

## 10. Functional requirements

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-REALM-001 | P0 | Realm `earshot` with `AddContact`, `RemoveContact`, `Send`, `Ask`, `PayRequest`, `Render` | `gno test` passes every refusal in §18 and the happy paths |
| FR-REALM-002 | P0 | New contact can't be paid until `NewContactWait` blocks pass | Test: pay right after save → `NEW_CONTACT_WAIT` |
| FR-REALM-003 | P0 | `Render` prints plain sentences, newest first, no tables | Test compares exact output; screen reader reads it top to bottom |
| FR-REALM-004 | P0 | Only a user (not another realm) can call the money functions | Direct-call guard in place; test from a test realm is refused |
| FR-NET-001 | P0 | Read Render pages, actions and notes straight from the Gno RPC in the browser | Gate 0 page shows qrender + qfuncs + qdoc from testnet with no server |
| FR-WAL-001 | P0 | Connect Adena, read address and GNOT balance, switch/confirm network | Banner shows `REAL · GNO TESTNET` or `REAL · GNO MAINNET` |
| FR-WAL-002 | P0 | Sign a `MsgCall` (realm, function, args, send) through Adena after two confirms | Tx hash returned and read back; no Adena call before confirm 2 (test with fake wallet) |
| FR-VB-001 | P0 | Voice browser: open an app, hear summary + cleaned page | Quest board reads with `@name` or "address ending xxxx" instead of full `g1…` |
| FR-VB-002 | P0 | Spoken numbered action menu from qfuncs + qdoc, hiding `cur realm` | Menu for quest board matches its functions |
| FR-VB-003 | P0 | Ask each input one at a time, typed by its Gno type (number, yes/no, text, address) | Wrong type → asked again, never filled in |
| FR-VB-004 | P1 | Apps list: Earshot, quest board, Tavern Bets, r/sys/users | All four open and read |
| FR-PAY-001 | P0 | Voice send to a saved contact with read-back | Journey A passes on testnet |
| FR-PAY-002 | P0 | Ask and pay requests by number | Journey C passes on testnet |
| FR-PAY-003 | P1 | Add contact by @name via `r/sys/users` | Journey D passes; unknown @name → `unknown_name` |
| FR-CAP-001 | P1 | Daily cap with an Adena session key limited to the Earshot realm (and `vm/exec` paths), with expiry | Only if Gate 0 item 3 passes; else fallback (§16) and labelled in §17 |
| FR-SPEECH-001 | P0 | Keep Solana Earshot's two speech modes: screen reader mode (ARIA live regions, no synthesis) and built-in voice | Existing announcer tests still pass |
| FR-TRY-001 | P0 | `/try`: read-only, no wallet, reads a demo address's Earshot page and the quest board | Judge hears an app in under 60 s |
| FR-DOCS-001 | P1 | `/docs` rewritten for Gno: blind guide + sighted guide | Voice examples come from one list tested against the parser |
| FR-CAR-001 | P1 | Car/hands-busy mode kept: one big talk button | Existing tests adapted and passing |

---

## 11. Domain rules and invariants

- **INV-1 Money math:** GNOT amounts are integers in ugnot (BigInt) everywhere. 1 GNOT = 1,000,000 ugnot. Display and speech are derived at the edge ("5000000ugnot" → "5 GNOT", "2500000ugnot" → "2 point 5 GNOT").
- **INV-2 Hear it before you sign it:** no Adena request unless (a) the full read-back was announced, (b) two separate confirmations came after it, (c) nothing changed since the read-back. Any change resets the flow.
- **INV-3 No guessing:** the voice parser is deterministic (rules, no AI). A missing, unclear or low-confidence (< 0.75) amount, number or name → ask again.
- **INV-4 Send is always explicit:** every action read-back says the GNOT sent, including "sending zero GNOT".
  Text written by someone else (a request note) is read only after the GNOT sent, labelled as theirs: "Pay request 4 on Earshot: mum asks 2 point 5 GNOT, sending 2 point 5 GNOT. Their note, written by mum: groceries." (review 2026-12-15, C1)
- **INV-5 No custody:** Earshot never asks for, sees or stores a seed phrase or Adena key. A session key, if used (FR-CAP-001), is limited by the chain to the Earshot realm, a daily cap and an expiry, and can be revoked in Adena.
- **INV-6 One voice at a time:** screen reader mode never calls `speechSynthesis`; built-in voice queues, never overlaps (unchanged from Solana Earshot).
- **INV-7 Fully operable without sight:** every control has an accessible name, a key and a voice command.
- **INV-8 Allowed apps only:** the voice browser opens only realms in the app list in `client/src/gno/apps.js` (P0: Earshot + quest board; P1: Tavern Bets, r/sys/users). A path typed by the user is read-only until added to the list.
- **INV-9 Chain says no, user hears why:** every realm panic code maps to one plain spoken sentence (table below). Unknown panic → "The app refused this. Nothing was sent." plus the raw code shown on screen.
- **INV-11 Own data only:** every realm write uses the caller's address (`cur.Previous().Address()`), never an address passed in as "me". Nobody can add, remove or pay from someone else's contacts, or pay a request that isn't addressed to them. The client keeps no shared state: settings live in each browser; a session key belongs to one wallet.
- **INV-12 Bounded storage:** the realm keeps at most 50 history lines per address and finds a person's requests through a per-address index, so no call or Render loops over all users. Each caller pays the storage deposit for their own writes.
- **INV-10 Public by default:** contact names and addresses saved in the realm are public on chain. The UI says so when saving the first contact and suggests nicknames.

**Action state machine (reuse Solana Earshot's trade machine, renamed):**
`IDLE → PARSED → ASKING_INPUTS → READ_BACK → CONFIRM_1 → CONFIRM_2 → SIGNING → SUBMITTED → {DONE | FAILED}`; any state before `SIGNING` → `CANCELLED`. Illegal transitions throw.

**Error codes** (`{ code, message, retryable, nextAction }`):

| Code | When | Retryable | Spoken next action |
|---|---|---|---|
| `NEW_CONTACT_WAIT` (realm) | Contact saved too recently | no | "You can pay them after a short wait." |
| `UNKNOWN_CONTACT` (realm) | Name not in your contacts | no | "Say contacts to hear your list." |
| `NAME_TAKEN` (realm) | Contact name already saved | no | "Pick another name." |
| `BAD_NAME` (realm) | Empty or over 30 characters | no | "Say a shorter name." |
| `NO_AMOUNT` (realm) | Send with zero GNOT | no | "Say an amount." |
| `WRONG_AMOUNT` (realm) | Request paid with a different amount | no | "Pay the amount asked." |
| `NAME_DOES_NOT_MATCH_ASKER` (realm) | Paying a request under the wrong contact | no | "Say who asked." |
| `NOT_YOURS_OR_PAID` (realm) | Request isn't to you, or already paid or declined | no | "Say requests to hear yours." |
| `NO_REQUEST` (realm) | Bad request number | no | "Say requests." |
| `ALREADY_ASKED` (realm) | You already have an open request with that person | no | "Wait until they pay it or decline it." |
| `INBOX_FULL` (realm) | That person already has `MaxOpenRequests` (20) open requests | no | "Try again later." |
| `NO_GNOT_HERE` (realm) | Coins attached to `AddContact`, `RemoveContact`, `Ask` or `DeclineRequest` | no | "Try again with no GNOT." |
| `ONLY_UGNOT` (realm) | A coin other than ugnot attached to `Send` or `PayRequest` | no | "Send GNOT only." |
| `BAD_ADDRESS` (realm) | Contact address not a valid Gno address | no | "Say the address again." |
| `BAD_AMOUNT` (realm) | Ask for zero or less | no | "Say an amount above zero." |
| `USER_CALLS_ONLY` (realm) | Money function called by another realm or a run script | no | "Call it from your wallet." |
| `rpc_unavailable` | RPC fails/times out/CORS refused | yes | "Try again in a moment." |
| `wallet_not_connected` | Action needs Adena | no | "Press K to connect Adena." |
| `wallet_rejected` | User rejected in Adena | no | "Start again if you want." |
| `wallet_changed` | Adena's account differs from the one the read-back used, checked just before signing | no | "Hear your wallet, then start again." |
| `wrong_network` | Adena on another chain | no | "Switch Adena to {network}." |
| `unknown_name` | @name not found in r/sys/users | no | "Say the name again." |
| `app_not_allowed` | Realm not in the app list | no | "Say apps to hear the list." |
| `command_not_understood` | Phrase not in grammar | no | "Say help." |
| `low_confidence` | Speech confidence < 0.75 on a money value | no | "Say the amount again." |
| `insufficient_balance` | Send > balance minus fee reserve | no | "Say a smaller amount." |
| `user_cancelled` | Escape / "cancel" | no | — |

### 11.1 Voice / keyboard grammar (deterministic)

| Intent | Example phrases | Key |
|---|---|---|
| wallet.read | "read my wallet", "balance" | W |
| apps.list / apps.open | "apps", "open quest board", "open app 2" | A |
| page.read | "read the page", "read more" | P |
| actions.list / actions.pick | "what can I do", "number 1", "do 2" | D |
| pay.send | "send 5 GNOT to mum" | S |
| pay.ask | "ask mum for 2.5 GNOT for groceries" | — |
| requests.read / requests.pay | "requests", "pay request 4" | Q |
| contacts.read / contacts.add | "contacts", "add contact Ada at @ada" | — |
| cap.set (P1) | "set daily limit 20 GNOT" | — |
| car.toggle | "car mode" | M |
| control | "repeat", "slower", "faster", "stop", "cancel", "confirm", "help" | Space / Esc / Enter / ? |

Check keys against Solana Earshot's `core/shortcuts.js` and drop keys of removed features. Amounts: digits and spoken numbers ("two point five", "half").

### 11.2 Page-to-speech cleanup (plain code, no AI)

Pure function in `client/src/gno/speak/`, unit-tested:
- Markdown headings → sentences; drop link URLs (keep link text); drop images; tables → "Table with N rows" then row by row only on "read more".
- `g1` + 38 characters → `@name` if known, else "address ending" + last 4.
- `NNNNNN ugnot` and `1.000000 GNOT` → spoken GNOT ("one GNOT", "2 point 5 GNOT").
- UTC timestamps → listener's local time in words.
- Summary first: page title + counts of list items ("3 open quests"), then "Say read more".

---

## 12. Non-functional requirements

- **Security:** no secrets anywhere (none exist). Content Security Policy `connect-src` limited to the testnet and mainnet RPC hosts. Never send user data to any other host.
- **Reliability:** RPC errors → `rpc_unavailable`, spoken; listening never blocks on signing.
- **Many users:** no server means no shared bottleneck of ours; each browser talks to the public RPC. Cache each app's qfuncs/qdoc in the browser for the session and re-fetch Render pages only when asked, to stay gentle on the public RPC.
- **Accessibility:** WCAG 2.2 AA target; axe tests kept; works at 390px; manual NVDA/VoiceOver test by Adesope.
- **Browser support:** Chrome/Edge with Adena (Adena is a Chrome extension); voice input in Chrome/Edge/Safari; keyboard everywhere.
- **Setup:** clean clone to running in ≤ 5 minutes; no env vars needed except optional RPC overrides (`VITE_GNO_TESTNET_RPC`, `VITE_GNO_MAINNET_RPC`, `VITE_EARSHOT_REALM_PATH`). These are public values, not secrets.

---

## 13. Architecture

```
[React client (Vite, static on Vercel)]
   speech in/out (Web Speech) ──┐
   page cleanup + menus (pure) ─┼─→ Gno RPC  (abci_query: vm/qrender, vm/qfuncs, vm/qdoc, vm/qeval, bank balance)
   action state machine (pure) ─┘
                                 └─→ Adena extension (connect, MsgCall, sign) ─→ Gno chain ─→ realm gno.land/r/<namespace>/earshot
```

- **Stack:** React 19 + Vite, plain CSS (no Tailwind), Vitest. Gno realm in `gno/`, tested with `gno test`. No server, no MongoDB. Reason: there are no secrets to protect and all data lives on chain.
- **Repo layout:**
  - `client/` — the app (copied from Solana Earshot, Solana parts removed).
  - `client/src/gno/rpc.js` — abci_query calls (one job: talk to the RPC).
  - `client/src/gno/adena.js` — connect, network, `MsgCall` (one job: talk to Adena).
  - `client/src/gno/apps.js` — allowed app list (§11 INV-8).
  - `client/src/gno/speak/` — page cleanup, GNOT words, address words (pure).
  - `client/src/gno/menu/` — qfuncs/qdoc → numbered menu, input types (pure).
  - `client/src/core/` — kept: parser (Gno grammar), action state machine, announcer.
  - `gno/r/earshot/` — the realm and its tests (`gnomod.toml`, `earshot.gno`, `earshot_test.gno`).
- **Trust boundaries:** the browser never holds a user key (except a session key if FR-CAP-001 ships, chain-limited); Adena signs; the realm enforces contacts, wait and request rules.
- **Pure core, effects at the edges:** parser, cleanup, menu builder, state machine are pure and unit-tested; RPC, Adena, speech are thin edges.

**Kept from Solana Earshot:** speech modes + announcer, recognizer, deterministic parser engine (numbers, normalize), read-back + confirm-twice state machine, shortcuts, skip link, theme, Car mode, Settings, Docs shell, PWA, axe tests.
**Removed:** `server/`, Solana wallet standard + mobile wallet adapter, Jupiter swaps and orders, CoinGecko anything (prices, charts, radio, new pools, alerts, RWA/Markets), chart sonify/share, Morning Earful's market parts, Render/MongoDB config.

---

## 14. Data model and chain contract

**Realm `earshot` state (multi-user, keyed by address):** `books[address][name] → {Name, Addr, AddedAt}`; `requests[id] → {ID, From, To, Amount, Note, Paid, Declined}` plus `inbox[address] → []id` and `sent[address] → []id`; `history[address] → []string` (newest 50 kept, INV-12). Render never loops over all users. Start from `docs/reference/gate6/earshot.gno` (passed locally Dec 14).

**Realm functions:**

| Function | Args | Sends GNOT | Refuses with |
|---|---|---|---|
| `AddContact(cur realm, name string, addr address)` | name, address | no | `BAD_NAME`, `NAME_TAKEN`, `BAD_ADDRESS`, `NO_GNOT_HERE` |
| `RemoveContact(cur realm, name string)` | name | no | `UNKNOWN_CONTACT`, `NO_GNOT_HERE` |
| `Send(cur realm, name string)` | name | yes (attached) | `UNKNOWN_CONTACT`, `NEW_CONTACT_WAIT`, `NO_AMOUNT`, `ONLY_UGNOT`, `USER_CALLS_ONLY` |
| `Ask(cur realm, name string, amount int64, note string)` | name, ugnot, note | no | `UNKNOWN_CONTACT`, `BAD_AMOUNT`, `ALREADY_ASKED`, `INBOX_FULL`, `NO_GNOT_HERE` |
| `PayRequest(cur realm, id int, name string)` | id, asker's contact name | yes (exact) | `NO_REQUEST`, `NOT_YOURS_OR_PAID`, `NAME_DOES_NOT_MATCH_ASKER`, `NEW_CONTACT_WAIT`, `WRONG_AMOUNT`, `ONLY_UGNOT`, `USER_CALLS_ONLY` |
| `DeclineRequest(cur realm, id int)` | id | no | `NO_REQUEST`, `NOT_YOURS_OR_PAID`, `NO_GNOT_HERE` |
| `ContactList(addr address) string` (read, not crossing) | address | — | — (one line per contact: name, address, saved-at block, payable-from block, tab-separated) |
| `OpenRequests(addr address) string` (read, not crossing) | address | — | — (one line per unpaid request to that address: id, asker, ugnot, note, tab-separated) |
| `Render(path string)` | "" → intro page (what Earshot is, how many people use it); an address → that person's contacts count, open requests and last lines | — | — |

Doc comments on every exported function are plain English, because Earshot reads them aloud as its own menu (`vm/qdoc`).

Phase 1 notes (built and tested 2026-12-15): `NewContactWait = 150` blocks (Gate 0 item 4). Direct-call guard is `cur.Previous().IsUserCall()` (not `IsUser()`, which admits `maketx run` scripts that can consume the attached coins first; see gno `docs/resources/effective-gno.md`). Contact names: lower case, 1–30 of `a-z 0-9 space - _ .`. Notes: up to 80 characters, markdown characters replaced by spaces. Paid requests leave the per-address inbox. Page lines name the other person by the name you saved, else "address ending xxxx". The client reads contacts and open requests with `vm/qeval` on `ContactList` / `OpenRequests`.

Mainnet prep (2026-12-15, review R1–R3): at most `MaxOpenRequests = 20` open requests per recipient and one open request per asker–recipient pair (`INBOX_FULL`, `ALREADY_ASKED`); the recipient can turn a request down with `DeclineRequest`, which frees the slot and tells the asker. Calls that send nothing refuse any attached coin (`NO_GNOT_HERE`); `Send` / `PayRequest` refuse any coin but ugnot (`ONLY_UGNOT`). `DeclineRequest` reaches the voice menu through its doc comment like every other function.

**RPC queries used (confirm exact formats in Gate 0):** `vm/qrender` (data `pkgpath:path`), `vm/qfuncs` (data `pkgpath`), `vm/qdoc` (data `pkgpath`), `vm/qeval` (e.g. resolve a name in `r/sys/users`), `bank/balances/<address>`.

**Adena calls (confirm against Adena docs in Gate 0):** `AddEstablish`, `GetAccount`, `GetNetwork` / `SwitchNetwork`, `DoContract` with one `/vm.m_call` message `{caller, send, pkg_path, func, args}`.

No HTTP API. No database.

---

## 15. Gno use and necessity

**Why Gno:** Earshot's voice browser only works because Gno apps describe themselves: a text Render page and an on-chain list of actions with notes. On EVM or Solana there is no standard text page or readable action list, so each app would need hand-built voice support.

| Gno feature | Job in the core path | File(s) |
|---|---|---|
| Realm (Gno code) | Contacts, new-contact wait, requests, plain-text page | `gno/r/earshot/earshot.gno` |
| `Render()` + `vm/qrender` | Every app's page, read aloud | `client/src/gno/rpc.js`, `client/src/gno/speak/` |
| `vm/qfuncs` + `vm/qdoc` | Spoken action menu for any simple app | `client/src/gno/menu/` |
| `r/sys/users` | Pay and save people by @name | `client/src/gno/names.js` |
| Session keys (gnokey PR #5614, Adena sessions) | Daily cap enforced by the chain (P1) | `client/src/gno/session.js` |
| Adena | Signing | `client/src/gno/adena.js` |

- **Evaluated and rejected:** GnoSwap (tables of base units, approvals, price math — not speakable by Dec 18); gnoweb text/markdown fetch (no CORS header — use RPC instead).
- **Credit (open source):** Adena (onbloc), gno / gnoweb (gnolang), any npm library used. Listed in README.

---

## 16. Decisions log and Gate 0

**Gate 0 — riskiest premises, checked first (Phase 0):**
1. **Browser can call the Gno testnet RPC** (CORS) for `vm/qrender`, `vm/qfuncs`, `vm/qdoc` from the deployed web page. Default tm2 config allows `*`; not confirmed on the live node. *Option B:* one Vercel serverless proxy function that forwards only these query paths (no keys, no storage). Log the choice here.
2. **Adena signs a `MsgCall` with GNOT attached on testnet** from our page. Manual test by Adesope (needs Adena + faucet GNOT). *Option B:* none — it's required.
3. **Testnet accepts session-key messages** (`MsgCreateSession`) and Adena can create one limited to our realm with a spend cap and expiry. *Option B:* normal Adena confirm on every send; FR-CAP-001 labelled "not available on this network" in §17 and README.
4. **Block time** on testnet and gnoland-1, to set `NewContactWait` to about 10 minutes. *Option B:* keep 50 blocks and state the real time measured.
5. **Name lookup:** which `r/sys/users` function resolves @name → address via `vm/qeval`.
6. **Exact testnet RPC URL and chain id** and the exact realm paths of the quest board and Tavern Bets (seen on `onyx.testnets.gno.land` on Dec 15: `r/g100nm…/tavernboard`, `r/g1f32n…/tavernbets` — full paths to be copied from the site).

**Result (2026-12-15, 00:28 UTC, Phase 0; raw output in `docs/gate0/EVIDENCE.md`):**
1. **PASS.** Testnet and mainnet RPC both answer CORS preflight with `access-control-allow-origin: *` (POST, content-type). The `/gate` page fetched qrender, qfuncs and qdoc for the quest board from `https://rpc.onyx.testnets.gno.land` in headless Chromium on a localhost origin: all OK (642 / 122 / 185 ms), no console errors. **Option B (proxy) not needed.** Re-check once from the live Vercel URL (Adesope, M5).
2. **Manual (M3).** Adena `DoContract` with one `/vm.m_call` `{caller, send, pkg_path, func, args, max_deposit}` read from Adena source (onbloc/adena-wallet ee9dd38, Dec 14). Not yet run live.
3. **Chain side PASS, Adena side open (checked 2026-12-15 ~02:30 WAT).** Both networks run `v1.0.0-rc.0` and answer `abci_query` path `auth/accounts/<addr>/sessions`; live session accounts already exist on both (testnet example: master `g1manfred…dlf5`, `spend_limit` `90000000ugnot`, `expires_at`, `allow_paths` `["*"]`; mainnet returns a `/gno.SessionAccount` too). Adena source (onbloc/adena-wallet `ee9dd38`) accepts `MsgCreateSession` through `DoContract` from a dApp, with the dApp supplying `session_key` (a public key), `allow_paths`, `spend_limit`, `spend_period`, `expires_at`. So the cap can be enforced by the chain. **Open:** after creating it, the txs must be signed with the session's private key. Either Earshot holds that key in the browser and signs/broadcasts itself (needs a tx-signing library and a key in browser storage), or Adena signs as the session account (not confirmed for dApp calls). Decision asked of Adesope before building Phase 6; FR-CAP-001 stays "not available" until built.
4. **Measured.** Testnet onyx-1: 1000 blocks in 4028 s = **4.03 s/block**. Mainnet gnoland-1: 1000 blocks in 3515 s = **3.52 s/block**. `NewContactWait` = **150 blocks** (about 10 min on testnet, about 9 min on mainnet).
5. **PASS.** `vm/qeval` data `gno.land/r/sys/users.ResolveName("moul")` returns `(&(struct{("g1manfred…" .uverse.address),("moul" string),(false bool)} …UserData) …)\n(true bool)`; unknown name returns `(nil *…UserData)`. Reverse: `ResolveAddress("g1…")` (string arg works). Calling `.Name()` on a nil result panics, so Earshot parses the struct text instead.
6. **Recorded.** Testnet chain id **`onyx-1`**, RPC **`https://rpc.onyx.testnets.gno.land`** (gnoweb `https://onyx.testnets.gno.land`). Mainnet chain id **`gnoland-1`**, RPC **`https://rpc.gno.land`**. Node version v1.0.0-rc.0. Quest board: **`gno.land/r/g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u/tavernboard`**. Tavern Bets: **`gno.land/r/g1f32nmr66mmu8yu3kty2z9y9pvsmwtymx7yz595/tavernbets`** (found with `vm/qpaths`).

**Exact query formats (confirmed):** JSON-RPC POST `{"jsonrpc":"2.0","id":1,"method":"abci_query","params":{"path":P,"data":base64(D)}}`; answer in `result.response.ResponseBase.Data` (base64) or `.Error` + `.Log`. `vm/qrender` D=`pkgpath:path`; `vm/qfuncs` D=`pkgpath` (JSON list, `cur` param typed as a long `interface {…}`); `vm/qdoc` D=`pkgpath` (JSON with `funcs[].crossing`, `params[].type` = `realm` for `cur`, plain `doc`); `vm/qeval` D=`pkgpath.Expr(…)`; `bank/balances/<addr>` D empty → `"123ugnot"`; `vm/qpaths` D=prefix → newline list.

**Evidence-based corrections:**
- The menu uses `vm/qdoc` `crossing: true` to find actions (state-changing functions) and hides the `cur realm` param; non-crossing exported functions (for example `QuestCount`, `GetQuest`) are reads and are not offered as actions. Phase 4: actions are numbered in source order (qdoc `line`) and kept only if `vm/qfuncs` also lists them; on the quest board that makes Post quest 1 and Accept quest 2 (the §3 example "1, Accept quest" was illustrative). Methods (qdoc `type` set) and params of types Earshot can't ask for are left out and counted aloud.
- The quest board exists on testnet only; mainnet path is empty until one is found (P0 mainnet voice browser covers Earshot's own realm).

**Resolved decisions — do not re-litigate:**

| Date | Decision | Reason / evidence |
|---|---|---|
| 2026-12-15 | Product = Earshot on Gno, a voice-first Gno wallet and voice browser | Adesope picked it after many ideation rounds |
| 2026-12-15 | New separate repo, Gno only; never touch the Solana repo or its deploy | His words: "i don't want this to affect the solana build in any way" |
| 2026-12-15 | No AI, no backend | His words: "i ain't got no AI api key to use" |
| 2026-12-15 | Story in `STORY.md` is final; add the two researched blind users and the survey | His words: "this is the story we are sticking to, add the 2 researched blind people and the survey though" |
| 2026-12-15 | Voice browser limited to 3–4 simple apps; GnoSwap out | Testnet check Dec 15 (ideation-2-weird.md) |
| 2026-12-15 | `r/sys/users` is in the app list read-only: its page is read, its actions are not offered | Live `vm/qdoc` on onyx-1: every crossing function is controller/GovDAO only (RegisterUser needs a whitelisted controller realm; Propose* are GovDAO). `@name` lookups use `ResolveName` via `vm/qeval` (Gate 0 item 5) |
| 2026-12-15 | Phase 6 skipped for now: no session-key daily cap. Every send is confirmed in Adena; Settings says "Daily cap: not available yet" | Adesope's choice on the decision card, 10:27 UTC. Reason: a spending key in browser storage is a new risk, and the cap is P1 (§16 Gate 0 item 3 evidence kept for later) |
| 2026-12-15 | `/vm.m_addpkg` files must be sorted by name (plain string order) | First deploy from `/deploy` failed in Adena's simulation: `/vm.InvalidPkgPathError`. tm2 `MemPackage.ValidateBasic` refuses unsorted files ("has unsorted files"), and the keeper reports it as InvalidPkgPath. Reproduced with gno's own `ValidateMemPackage` on our exact files: [gnomod.toml, earshot.gno] fails, [earshot.gno, gnomod.toml] passes. Fixed in `realmPackage.js` |
| 2026-12-15 | Reusing Solana Earshot code is allowed if disclosed | DoraHacks rules: "Projects started before the program can enter if they meet the requirements above"; credit open-source parts |
| 2026-12-15 | Keep Gno code in `gno/` and `client/src/gno/` for an easy merge later | Coordinator plan, his merge question |
| 2026-12-15 | Agents never deploy; Adesope deploys the realm and the Vercel project | Standing rule from Solana Earshot |
| 2026-12-15 | No invented blind users or testimonials; say "not yet tested with blind users" | Honesty rules |

---

## 17. Real vs mocked

| Part | Real or mocked | How the UI shows it |
|---|---|---|
| Earshot realm on testnet / mainnet | Real (once deployed) | `REAL · GNO TESTNET` / `REAL · GNO MAINNET` banner |
| Voice browser reads + menus | Real chain data | same banner |
| Adena signing | Real | tx hash read back |
| Session-key daily cap | Real only if Gate 0 item 3 passes; else not available | Settings says "Daily cap: not available yet" |
| `/try` | Real chain reads, no signing | `TRY IT · READ-ONLY` banner |
| Blind-user testing | Not done | README honest note |

No mock data in the app. Test fixtures stay in tests.

---

## 18. Break-it lab

Real requests through the real code, each refused:

| # | Try | Expected |
|---|---|---|
| 1 | Pay a contact saved a minute ago | Realm `NEW_CONTACT_WAIT`, spoken |
| 2 | "Send 5 GNOT to bob" (not saved) | `UNKNOWN_CONTACT` before Adena opens (client checks) and the realm refuses too |
| 3 | Pay request 4 with 1 GNOT instead of 2.5 | `WRONG_AMOUNT` |
| 4 | Pay a request twice | `NOT_YOURS_OR_PAID` |
| 5 | Confirm once, then wait | No Adena request |
| 6 | Escape mid-flow | "Cancelled. Nothing was sent." |
| 7 | "Open gnoswap" | `app_not_allowed` |
| 7b | Bob tries to pay a request Ada sent to Mum | `NOT_YOURS_OR_PAID` |
| 8 | Send over the daily cap (P1, if sessions work) | Chain refuses; spoken |

---

## 19. Seeded checks and success measures

- **Fixture:** a saved qfuncs + qdoc JSON of the quest board (from testnet, Gate 0) must always build the same numbered menu (snapshot test).
- **Fixture:** a saved quest board Render page must always produce the same cleaned speech text.

| Measure | Target |
|---|---|
| Judge hears an app on `/try` | ≤ 60 s |
| Voice take-quest end to end on testnet | Pass, tx hash shown |
| Break-it lab rows 1–7b | 8/8 |
| Two real wallets pay each other on testnet | Pass, both tx hashes |
| Fresh-clone setup | ≤ 5 min |

---

## 20. Test plan

- **Realm (`gno test ./gno/r/earshot/`):** every refusal in §11 table, happy send/ask/pay, Render exact text, direct-call guard, and a three-user test (Ada, Mum, Bob): each has their own contacts, Bob can't pay or see-as-his a request between Ada and Mum, same contact name under two users points to different addresses, history stays capped at 50.
- **Client (Vitest):** cleanup, GNOT words, address words, menu builder, input typing, parser grammar §11.1, action state machine (no Adena call before confirm 2), panic-code → sentence mapping, axe tests on every screen.
- **Manual:** Adena + NVDA/VoiceOver on the read-back and the pop-up (Adesope).
- Test counts are reported only after they pass.

---

## 21. Product surfaces — 5 screens, no sprawl

1. **Listen** (`/`) — wallet balance, your Earshot page read aloud, requests waiting.
2. **Apps** (`/apps`) — app list, page reader, numbered action menu, input prompts, read-back.
3. **Pay** (`/pay`) — contacts, send, ask, requests.
4. **Car mode** (`/car`) — one big talk button.
5. **Settings and help** (`/settings`) — speech mode, voice speed, network, daily cap (P1), shortcuts.

Plus **Try it** (`/try`, read-only, no wallet) and **Docs** (`/docs`). Banner: `REAL · GNO TESTNET`, `REAL · GNO MAINNET` or `TRY IT · READ-ONLY`.

---

## 22. Demo script — about 3 minutes

| Time | Act | On screen | Line |
|---|---|---|---|
| 0:00–0:30 | The wall | Screen reader on a normal wallet pop-up | "Blind people have used crypto for over ten years. Every wallet was built for eyes first." |
| 0:30–0:50 | Gno is different | A Render page + its action list | "Gno apps are text first and list their own actions." |
| 0:50–1:50 | Real action | "Open quest board" → menu → "number 1, quest 3" → read-back → confirm twice → Adena → tx | "She took a quest with her eyes closed." Tx hash uncut. |
| 1:50–2:20 | Break it | "Send 50 GNOT to support" → refused | "The chain itself makes new contacts wait." |
| 2:20–2:50 | Pay a friend | Ask + pay request; the gno.land page read with no app | "Requests, by name, in plain sentences." |
| 2:50–3:00 | Close | Logo + tagline | "Gno made the code readable. Earshot makes the apps hearable." |

Recording rule: record each act the moment it works. A rough version goes in the Tuesday entry.

---

## 23. Judge experience

**60-second judge path (goes in README):**
1. Open `/try` → press **A** → "open quest board" (or click it). Hear the summary and the page.
2. Press **D** → hear the numbered actions with their notes.
3. Open the Earshot realm on gno.land testnet/mainnet with any screen reader: plain sentences.
4. Watch the video for the signed actions (judges may not have Adena).

---

## 24. Rubric → evidence

| Criterion | Evidence |
|---|---|
| Code (40%) | Realm + tests, pure client core + tests, Gno use table §15 |
| User appeal (20%) | Blind-first, works for hands-busy users, `/try` with no wallet |
| Creativity (20%) | First voice layer on Gno; uses qrender + qfuncs + qdoc as a self-describing menu |
| Docs + demo (20%) | README with story, judge path, honest limits; video |

---

## 25. Positioning and judge Q&A

**Positioning statement:**
> Gno already has readable code, readable pages and a wallet. Earshot is the missing voice: it reads any simple Gno app aloud, turns its own action list into a spoken menu, and won't sign until you've heard it back and said yes twice.

- *Is this new?* Earshot started before Gnome Tavern as a voice-first Solana app (also entered in Long Tail). Everything on Gno is new: the realm, the voice browser, Adena signing, @names and the daily cap. The Solana parts reused are the speech, parser and read-back code.
- *Why no AI?* Money by voice must not be guessed. Rules either match or Earshot asks again.
- *Every app?* Simple apps today. Complex apps (GnoSwap) need their own read-back.
- *Tested with blind users?* Not yet. Designed from published research; testing is the first roadmap item.
- *Privacy?* Contacts on chain are public; we say so and suggest nicknames.

---

## 26. Scope control

**P0 — must ship:** realm (FR-REALM-*), RPC reads, Adena connect + sign, voice browser on Earshot + quest board, send/ask/pay requests, two speech modes, `/try`, README, testnet + mainnet deploy, demo video.
**P1 — only after P0 is on testnet AND recorded:** Tavern Bets + r/sys/users in the app list, add by @name, session-key daily cap, Docs rewrite, Car mode.
**Never in this build (→ ROADMAP.md):** AI, backend, GnoSwap, Solana anything, merging with the Solana repo, mobile wallet support, retention-prize campaigns.

---

## 27. Build order and phases

The coding agent builds in a cloud environment, one phase at a time, without waiting between phases: when a phase matches its acceptance criteria below, it updates PROJECT_STATE.md, commits and pushes to GitHub, and starts the next phase. It stops only when Adesope must do something by hand (list: ROADMAP.md §5), and then gives him a very simple step-by-step guide (CLAUDE.md §10). Times are WAT.

### Phase 0 — New repo + strip Solana + Gate 0 (Tue morning)
- **Goal:** a clean Gno-only copy that builds, and answers to Gate 0.
- **Scope:** copy Solana Earshot files into `earshot-gno` (no `.git`, no Solana remote); delete `server/` and every Solana/CoinGecko/Jupiter feature (§13 Removed); root `package.json` with `client` workspace only; `vercel.json` without the Render rewrite, with `connect-src` for the Gno RPC hosts; `client/src/gno/rpc.js`; a hidden `/gate` screen that fetches qrender + qfuncs + qdoc for the quest board and shows raw results; `gno/r/earshot/` copied from gate6.
- **Acceptance:** `npm run verify` passes; no file mentions Solana/Jupiter/CoinGecko except README history lines; `/gate` works locally against testnet; Gate 0 items 1, 4, 5, 6 recorded in §16 with raw output; items 2 and 3 written as manual tasks.
- **Record:** —

### Phase 1 — Realm on testnet
- **Goal:** realm passes tests and is ready to deploy.
- **Scope:** finish `gno/r/earshot/` per §14 (add `RemoveContact`, direct-call guard, intro Render page, plain doc comments, `NewContactWait` from Gate 0 item 4); `gno test`; a deploy guide (gnokey `addpkg` to `gno.land/r/<his address>/earshot` on testnet) in PROJECT_STATE manual tasks.
- **Acceptance:** all realm tests pass; manual task for deploy written in simple steps.
- **Record:** —

### Phase 2 — Listen + Adena + Try it
- **Goal:** connect Adena, hear balance and your Earshot page; `/try` read-only.
- **Scope:** `client/src/gno/adena.js`, network banner, Listen screen, Try screen with a demo address (`VITE_DEMO_ADDRESS`, public).
- **Acceptance:** with Adena on testnet, balance + page read aloud in both speech modes; `/try` works with no wallet.
- **Record:** —

### Phase 3 — Pay: contacts, send, ask, requests
- **Goal:** Journeys A, B, C on testnet.
- **Scope:** Pay screen, grammar for pay intents, action state machine wired to Adena `MsgCall` with `send`, panic-code sentences.
- **Acceptance:** tests for state machine and grammar; manual testnet run by Adesope gives tx hashes; break-it rows 1–6 pass.
- **Record:** Acts 4–5.

### Phase 4 — Voice browser on the quest board
- **Goal:** Act 3 works.
- **Scope:** Apps screen, `apps.js` (Earshot + quest board), cleanup, menu builder, input prompts, read-back, sign.
- **Acceptance:** fixtures §19 pass; take a quest on testnet by voice (Adesope runs it); break-it row 7 passes.
- **Record:** Act 3.

### ROUGH ENTRY — before Tue 10:00 PM WAT (hard: screening closes Wed 2:00 AM)
- README (story, judge path, honest limits, "what's new vs Solana"), testnet realm link, live Vercel link, a rough screen recording. **Adesope** submits the DoraHacks BUIDL. Agents never submit.

### Phase 5 — More apps + @names (Wed)
- **Scope:** Tavern Bets and r/sys/users in `apps.js`; coin question for wager functions; add contact by @name.
- **Acceptance:** both apps read and menu correctly; Journey D passes.

### Phase 6 — Daily cap with a session key (Wed, only if Gate 0 item 3 passed)
- **Scope:** "set daily limit" creates a session limited to the Earshot realm, cap and 7-day expiry; sends use it; "revoke limit".
- **Acceptance:** over-cap send refused by the chain on testnet (break-it row 8). If Gate 0 failed: skip, keep the fallback label, log in §16.

### Phase 7 — Mainnet, docs, video, final entry (Wed–Thu)
- **Before the mainnet deploy (agent):** realm fixes R1–R3 from `docs/reviews/2026-12-15-wallet-security.md` (cap open requests per recipient and per asker; refuse GNOT on non-paying calls; refuse non-ugnot coins), with realm tests. Mainnet paths are permanent, so these go in before M9.
- **Scope:** Adesope deploys realm to gnoland-1 (with the free GNOT if screening passed) and points the app at mainnet; Docs page rewrite; Car mode check; README final; REAL_VS_MOCKED final; video.
- **Acceptance:** PRD §30 checklist all ticked before Thu 8:00 PM WAT.

---

## 28. Deadline plan (WAT)

| When | Work | Gate |
|---|---|---|
| Tue 15 Dec (day) | Phases 0–4 | Quest taken by voice on testnet |
| Tue 15 Dec, 10 PM | Rough entry | Submitted by Adesope |
| Wed 16 Dec, 2 AM | Screening cutoff | Free mainnet GNOT if passed |
| Wed 16 Dec | Phases 5–6 | @names, cap or fallback |
| Thu 17 Dec | Phase 7 | Mainnet + video + final entry by 8 PM |
| Fri 18 Dec, 2 AM | Official deadline | No feature commits after |

Note: Adesope also submits the Solana Earshot to Long Tail by Wed 16 Dec, 00:59 WAT. Manual Gno tasks on Tuesday must stay short.

---

## 29. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Live RPC blocks browser CORS | High | Gate 0 item 1 first; Option B tiny proxy function |
| Adena pop-up hard with a screen reader | High | Read-back happens in Earshot first; tell users not to edit in the pop-up (the "Hold" button trap); session key removes most pop-ups |
| Session keys not live on testnet/mainnet | Medium | Fallback to normal confirm; labelled honestly |
| Quest board / Tavern Bets change or vanish | Medium | Fixtures for tests; Earshot's own realm always works |
| Mainnet GNOT not granted | High | Rough entry before Wed 2 AM; if missed, buying GNOT is Adesope's call |
| Accidentally touching the Solana repo | High | Copy without `.git`; no Solana remote; CLAUDE.md rule |
| Contacts on chain are public | Medium | Say so in UI and README; suggest nicknames |
| Scope creep | High | ROADMAP.md; P0 first |

---

## 30. Definition of finished

- [ ] Realm live on testnet and gnoland-1; paths in README and DoraHacks.
- [ ] A stranger can open `/try` and hear an app with no wallet.
- [ ] Take a quest, send, ask and pay a request by voice on chain, with tx hashes.
- [ ] Break-it rows 1–7b refused live.
- [ ] Two different wallets have used it on chain (send + ask + pay between them).
- [ ] `npm run verify` and `gno test` pass on a clean clone.
- [ ] README says what is reused from Solana Earshot and what is new; credits listed; source links verified by Adesope.
- [ ] Video shows every act; the real action is uncut.
- [ ] §17, REAL_VS_MOCKED.md, UI banners, README and DoraHacks agree.
- [ ] PROJECT_STATE.md is current.

---

## 31. Submission fields

| Field | Source |
|---|---|
| Short description | `STORY.md` "Short (DoraHacks)" |
| Testnet + mainnet links, realm path (top of BUIDL details) | PROJECT_STATE §6 |
| Repo / live app / video | PRD header |
| What's new vs before | §25 first answer |

---

## 32. Future story

- Test with blind and low-vision users first.
- A read-back profile any Gno app can publish (a small package apps import), so complex apps like GnoSwap can be spoken safely.
- Merge with Solana Earshot: one app, network switch.

---

## 33. Open questions

| # | Question | Owner | Decide by |
|---|---|---|---|
| 1 | Realm namespace: his address namespace (default) or a registered @name? | Adesope | Phase 1 |
| 2 | Demo address for `/try` (a throwaway testnet account with some history) | Adesope | Phase 2 |
| 3 | Source links for Staffen (CoinDesk), McGee (Bitcoin.com), ACM CHI 2023 — verified URLs | Adesope | Before README is public |

When answered, move the answer to §16.
