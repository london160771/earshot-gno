# Real vs. mocked — Earshot on Gno

Stated plainly. The banner always shows the mode: **`REAL · GNO TESTNET`**, **`REAL · GNO MAINNET`** or **`TRY IT · READ-ONLY`**.

Status: 2026-12-15, testnet build. Phases 0–5 built and tested with a fake Adena and fake RPC; reads checked live on testnet. Real testnet transactions so far: the realm deploy, a quest taken by voice, a contact saved and 1 GNOT sent by voice. Update this file at every phase.

| Part | Real or mocked | Proof |
|---|---|---|
| Earshot realm (contacts, new-contact wait, requests, page) | Real, deployed on testnet; passes `gno test` | Testnet `gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot`, tx `c04074cb4fa800d8e7c7774688414ead40388927d477d0ae4277e168ef8dee35` (height 1880395) · [mainnet path + tx]. The testnet realm predates the request cap and `DeclineRequest` (review R1–R3); the mainnet deploy will include them. |
| Each user's own data, keyed by their address | Real in the realm tests (three users); on chain once deployed | [two wallets' tx hashes] |
| App pages read aloud (`vm/qrender`) | Real chain data | Quest board read live from testnet in a browser, 2026-12-15 (`PROJECT_STATE.md`) |
| Spoken action menus (`vm/qfuncs`, `vm/qdoc`) | Real chain data | Quest board menu read live from testnet, 2026-12-15 |
| Wallet balance | Real chain data | `/try` read a public testnet address live, 2026-12-15 |
| Adena signing (pay, ask, take a quest) | Real. Quest taken, contact saved and 1 GNOT sent by voice on testnet; ask/pay request not yet run live | Accept quest 2: `76d09bb1701cafec5230059b3307a9b6beffd1f218b8e4180fc8a920bda05354` · AddContact: `a295af7a8dd55975f0e0f7c1faaa229c81757ba30c47a40352f20249f71b4f05` · Send: `f6c673afca061c526da3b2891ac2b2e042ba3d0f972a7883d985a975f6b88b9e` |
| Save contacts by @name (`r/sys/users`) | Real chain lookup (`ResolveName`); format checked live on testnet | Gate 0 item 5, PRD §16 |
| Daily cap with a session key | Not built (Adesope's choice, Dec 15). Session keys are live on both networks, but Earshot doesn't use them; Settings says "not available yet" | PRD §16 |
| Try it (`/try`) | Real chain reads, no signing | — |
| Testing with blind users | Not done | — |

**Checked (PRD §16 Gate 0):** testnet and mainnet RPC allow calls from a web page (CORS `*`), so no proxy is needed.

**Unchecked right now:**
- How the Adena pop-up sounds with NVDA or VoiceOver (checked from its source code only).

**Fallbacks:** with no daily cap, every send is confirmed in Adena.

**Not built yet:** see `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code agree. An honest "not yet" beats a fake green badge.
