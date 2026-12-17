# Earshot on Gno

**Gno made the code readable. Earshot makes the apps hearable.**

Earshot is a Gno wallet you can talk to. It reads Gno apps out loud and lets you use them by voice.

Earshot is a voice-first wallet for Gno, built for blind and low-vision people and useful for anyone who'd rather talk than tap. Gno apps are text first and list their own actions on chain, so Earshot can read any simple Gno app aloud and run it by voice. Pay people by the name you saved, and hear every amount read back before you confirm twice. You can save people by their Gno @name. A daily spending cap with a session key is planned.

Anyone can use it: connect your own Adena wallet and you get your own contacts, payment requests and history, kept under your own address on chain.

> Built for **Gnome Tavern** (DoraHacks, Gno.land). Status: live on testnet; deployed to mainnet (gnoland-1) and waiting for a Gno package approver to enable it. Working now: Listen, Try it, Pay (with @names), and the voice browser on the Tavern quest board and Tavern Bets. See [PROJECT_STATE.md](PROJECT_STATE.md) for what works today and [REAL_VS_MOCKED.md](REAL_VS_MOCKED.md) for what's real.

[Live app](https://earshot-gnoo.vercel.app) · [Try it, no wallet](https://earshot-gnoo.vercel.app/try) · [Testnet realm](https://onyx.testnets.gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot) · [Mainnet realm](https://gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot) · [Demo video](https://youtu.be/KYuGPh9vp0U)

## The story

In 2014, Michael Staffen, a bitcoin user who lost his sight during cancer treatment, wrote that every wallet he tried failed with his screen reader. Craig McGee, a blind bitcoiner in the UK, told Bitcoin.com he uses Bitcoin Core's debug console because the normal app doesn't work with his screen reader. A 2023 survey at ACM CHI found that 78% of the disabled crypto users it asked had hit at least one accessibility problem. Blind people have used crypto for over a decade. Every app was built as pictures and buttons first, and a screen reader got whatever was left.

Gno is different. It makes four things easy that are hard on other chains:

**Every app is text first.** A Gno app draws its own page in plain words, so there's nothing to "make accessible". Earshot just reads it out loud.

**Every app explains itself.** The chain lists what you can do in each app, with plain notes, like "AcceptQuest takes an open quest". Earshot turns that into a spoken menu, so a new simple Gno app works by voice on the day it goes live.

**People have names.** On Gno you can pay @name instead of reading out 40 random characters. That's easier for everyone, and much safer when you can't see the screen.

**Spending can have a limit.** Gno supports session keys with a spend cap enforced by the chain (we checked: they are live on testnet and mainnet). Earshot doesn't use them yet; today every send is confirmed in Adena.

For blind users, that means crypto they can finally use alone. For everyone else, it means a wallet you can talk to while you're cooking, driving or walking.

Gno was built so people can read the code. Earshot makes it so people can hear the apps.

Sources:
- Michael Staffen, CoinDesk, 2014: https://www.coindesk.com/bitcoin-needs-accessible-visually-impaired
- Craig McGee, Bitcoin.com: https://news.bitcoin.com/bitcoin-accessibility-from-a-blind-persons-perspective

<!-- Adesope: open each source, check the quote and the number match, then paste the link. Don't publish with placeholders. -->

## What it does

`LISTEN → HEAR WHAT YOU CAN DO → SAY IT → HEAR IT BACK → CONFIRM TWICE`

- **Hear simple Gno apps.** "Open quest board." Earshot reads a short summary, then the page, with long addresses turned into "address ending 7 x q 4" and amounts said as GNOT. Apps on the list today: Earshot, the Tavern quest board, Tavern Bets, and Gno names (`r/sys/users`, read only).
- **A spoken menu, from the chain itself.** "What can I do?" Earshot reads the app's own action list and notes as a numbered menu. "Number 2." It asks each input one at a time (whole number, yes or no, text, or a g1 address).
- **Hear it back, confirm twice.** Every action is read back in full, including how much GNOT it sends (even zero). Nothing goes to Adena until you've said yes twice.
- **Pay people by name.** Save "Mum" once with her address, then "send 5 GNOT to Mum". Or save by @name: "add contact Ada at @ada" looks Ada up in `r/sys/users` and reads back her address ending.
- **A wait for new contacts.** The Earshot realm won't pay a contact you saved a few minutes ago, so a scammer who talks you into saving "Support" can't be paid on the spot.
- **Ask and pay requests.** "Ask Mum for 2.5 GNOT for groceries." Mum hears it and says "pay request 4". The realm checks the asker and the amount.
- **A page you can read with no app.** The Earshot realm page on gno.land is plain sentences a screen reader reads top to bottom.
- **Two speech modes.** Screen reader mode (Earshot stays quiet and your screen reader speaks) or built-in voice. Keyboard always works.
- **No AI.** Rules match what you say, or Earshot asks again. Nothing is guessed with your money.

## Judge path, 60 seconds

1. Open **Try it** (`/try`). No wallet needed.
2. Press **A**, then say or type "open quest board". Hear the summary and the page.
3. Press **P** to hear the page, then **D** to hear the numbered actions with their notes. Try it won't sign anything.
4. Open the Earshot realm page on gno.land with any screen reader. It reads plain sentences: [testnet realm page](https://onyx.testnets.gno.land/r/g189gpd7jqkqeac9p44y74n8rr7nlrvufc4uy92s/earshot).
5. Watch the [demo video](https://youtu.be/KYuGPh9vp0U) for signed actions with Adena.

## What's new for Gnome Tavern (and what isn't)

Earshot started before Gnome Tavern as a voice-first Solana app (also entered in the Long Tail hackathon, repo `london160771/earshot`). This repo is a separate, Gno-only copy.

- **Reused from Solana Earshot:** the speech modes and announcer, voice input, the rule-based command parser, the read-back and confirm-twice flow, keyboard shortcuts, Car mode, Settings and the accessibility tests.
- **New for Gnome Tavern:** the `earshot` realm (contacts by spoken name, new-contact wait, payment requests, plain-text page), the voice browser for Gno apps (Render pages and on-chain action lists read aloud), Adena connect and signing, Try it, and saving contacts by @name. Not built: the session-key daily cap.
- **Removed:** everything Solana (wallets, swaps, prices, charts, stocks).

## How it uses Gno

| Gno feature | What Earshot does with it | File |
|---|---|---|
| Realm | Contacts, new-contact wait, requests, plain-text page, for every user | `gno/r/earshot/` |
| `Render()` (`vm/qrender`) | Reads any app's page aloud | `client/src/gno/rpc.js`, `client/src/gno/speak/` |
| Action list + notes (`vm/qfuncs`, `vm/qdoc`) | Spoken numbered menu | `client/src/gno/menu/` |
| `vm/qeval` | Reads your contacts and requests from the realm | `client/src/gno/hooks/usePay.js` |
| `r/sys/users` | Save people by @name (`ResolveName` via `vm/qeval`) | `client/src/gno/names.js` |
| Session keys | Daily cap enforced by the chain (live on both networks; not used by Earshot yet) | not built |
| Adena | Signing | `client/src/gno/adena.js` |

## What's real

Real chain reads on Gno testnet today; transactions are signed by your own Adena wallet. Mainnet deploy is done and waiting for Gno's approval. No mock data in the app. See [REAL_VS_MOCKED.md](REAL_VS_MOCKED.md).

## Architecture

```
React app (static, Vercel) ── Gno RPC (pages, action lists, balances)
                           └─ Adena (signs) ── Gno chain ── realm earshot
```

No server, no database, no AI, no API keys.

## Run it locally

Needs Node 22+ and, for realm tests, the `gno` binary.

```bash
npm install
npm run dev          # app on :5173
npm run verify       # lint + tests + build
npm run test:realm   # gno test ./gno/r/earshot/
```

## Known limits

- Simple Gno apps only. Complex apps like GnoSwap are out of scope.
- Contact names and addresses saved in the realm are public on chain, like everything on a blockchain. Use nicknames.
- Adena's own pop-up shows raw amounts and has a mouse-only button if you edit anything there. Earshot reads everything back first; don't edit in the pop-up.
- No daily spending cap yet. Every send is confirmed in Adena, and Settings says so.
- Voice input works in Chrome, Edge and Safari; Adena is a Chrome extension. The keyboard always works.

## Credits

Adena wallet (onbloc), Gno and gnoweb (gnolang). Other open-source libraries are listed in `package.json`.

## Honest note

Earshot was designed from published research with blind users. It has not yet been tested with blind users. That's our next step.
