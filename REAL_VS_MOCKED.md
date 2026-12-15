# Real vs. mocked — Earshot on Gno

Stated plainly. The banner always shows the mode: **`REAL · GNO TESTNET`**, **`REAL · GNO MAINNET`** or **`TRY IT · READ-ONLY`**.

Status: nothing is built or deployed yet (2026-12-15). Update this file at every phase.

| Part | Real or mocked | Proof |
|---|---|---|
| Earshot realm (contacts, new-contact wait, requests, page) | Real once deployed | [testnet path + tx] · [mainnet path + tx] |
| Each user's own data, keyed by their address | Real, on chain | [two wallets' tx hashes] |
| App pages read aloud (`vm/qrender`) | Real chain data | [ ] |
| Spoken action menus (`vm/qfuncs`, `vm/qdoc`) | Real chain data | [ ] |
| Adena signing | Real | [tx hashes] |
| Pay by @name (`r/sys/users`) | Real, P1 | [ ] |
| Daily cap with a session key | Real only if the network accepts session keys; otherwise not available and said so in Settings | [Gate 0 item 3 result] |
| Try it (`/try`) | Real chain reads, no signing | — |
| Testing with blind users | Not done | — |

**Unchecked right now (from PRD §16 Gate 0):**
- Whether the live testnet and mainnet RPC allow calls from a web page (CORS).
- Whether testnet and mainnet accept session-key messages.
- How the Adena pop-up sounds with NVDA or VoiceOver (checked from its source code only).

**Fallbacks:** if the RPC blocks the browser, a tiny Vercel function forwards only the read queries (no keys, no storage), logged in PRD §16. If session keys aren't live, every send is confirmed in Adena.

**Not built yet:** see `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code agree. An honest "not yet" beats a fake green badge.
