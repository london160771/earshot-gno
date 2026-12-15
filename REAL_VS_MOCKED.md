# Real vs. mocked — Earshot on Gno

Stated plainly. The banner always shows the mode: **`REAL · GNO TESTNET`**, **`REAL · GNO MAINNET`** or **`TRY IT · READ-ONLY`**.

Status: 2026-12-15, testnet build. Phases 0–5 built and tested with a fake Adena and fake RPC; reads checked live on testnet. No transaction has been signed with Earshot yet. Update this file at every phase.

| Part | Real or mocked | Proof |
|---|---|---|
| Earshot realm (contacts, new-contact wait, requests, page) | Real code, passes `gno test`; not deployed yet | [testnet path + tx] · [mainnet path + tx] |
| Each user's own data, keyed by their address | Real in the realm tests (three users); on chain once deployed | [two wallets' tx hashes] |
| App pages read aloud (`vm/qrender`) | Real chain data | Quest board read live from testnet in a browser, 2026-12-15 (`PROJECT_STATE.md`) |
| Spoken action menus (`vm/qfuncs`, `vm/qdoc`) | Real chain data | Quest board menu read live from testnet, 2026-12-15 |
| Wallet balance | Real chain data | `/try` read a public testnet address live, 2026-12-15 |
| Adena signing (pay, ask, take a quest) | Real Adena calls; only tested with a fake Adena so far | [tx hashes, manual tasks M6a/M6b] |
| Save contacts by @name (`r/sys/users`) | Real chain lookup (`ResolveName`); format checked live on testnet | Gate 0 item 5, PRD §16 |
| Daily cap with a session key | Not built yet; only if the network accepts session keys | [Gate 0 item 3 result] |
| Try it (`/try`) | Real chain reads, no signing | — |
| Testing with blind users | Not done | — |

**Checked (PRD §16 Gate 0):** testnet and mainnet RPC allow calls from a web page (CORS `*`), so no proxy is needed.

**Unchecked right now:**
- Whether testnet and mainnet accept session-key messages.
- How the Adena pop-up sounds with NVDA or VoiceOver (checked from its source code only).

**Fallbacks:** if session keys aren't live, every send is confirmed in Adena.

**Not built yet:** see `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code agree. An honest "not yet" beats a fake green badge.
