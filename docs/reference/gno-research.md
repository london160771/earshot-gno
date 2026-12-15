# Gno research notes for Earshot on Gno (Dec 15, 2026)

Copied from the ideation notes. Claims here were checked on the dates given; re-check anything the build depends on (PRD §16 Gate 0).

His ask (Dec 15, 12:05 AM Lagos): "Explore Earshot on Gno". Earshot is his voice-first, blind-friendly Solana trading app (repo london160771/earshot, live at earshot-sol.vercel.app). Rip on Gno was dropped just before this (about 12 prediction markets already exist).

### What carries over and what doesn't
- **Carries over:** screen reader mode and built-in voice mode, the rule-based voice parser, "hear it back, then confirm twice", car and gym mode, Morning Earful and its streak, the Docs guides, keyboard shortcuts.
- **Doesn't carry over:** the Solana trading half (Jupiter swaps, tokenized stocks, CoinGecko prices, chart melodies of Solana tokens). Gno has no tokenized stocks and CoinGecko doesn't cover Gno tokens. A GnoSwap read-back swap is possible later, but not by Wednesday.

### The Gno version: a voice-first wallet for sending and asking
- **Contacts by spoken name:** save "Mum" once, then say "send 5 GNOT to Mum". The user never has to hear or type a 40-character g1 address. Gno's username registry (r/sys/users) also lets her say "add @name".
- **Safe send:** Earshot reads the deal back ("5 GNOT to Mum, saved 3 days ago"). She confirms twice and Adena signs. The realm only pays saved contacts. A new contact can't be paid for a short wait, so a scammer who talks her into saving "Support" can't be paid on the spot.
- **Payment requests:** "Ask Ada for 2.5 GNOT for groceries" goes on chain. Ada hears "Mum asks you for 2.5 GNOT for groceries, request 1" and says "pay request 1". The realm checks that the asker is her saved Mum and that the amount matches.
- **A page a screen reader can read with no app:** the realm's Render page is plain sentences, newest first ("You sent 5 GNOT to mum."). No tables, charts or buttons.
- **Chain-enforced limits (P1, needs checking):** Gno now has session keys in its source (gnokey support merged May 2026). A session key can be limited to one realm, a spend cap per period and an expiry. So she could approve once ("Earshot may send up to 20 GNOT a day, only through Earshot, for 7 days"), and after that voice sends need no pop-up, while the chain itself refuses anything over the cap. This is the strongest "only on Gno" point. Not yet checked: whether testnet and mainnet have it switched on, and whether Adena can create one.

### Against his bar
- **Global users:** yes. About 43 million blind and 295 million severely visually impaired people worldwide (source in Earshot's PRD). Studies of MetaMask (USENIX SOUPS 2023) and a 2025 review of bitcoin wallets found major blockers for screen reader users.
- **Shines on Gno:** yes. The Render page is plain text, contacts are readable rules, it uses the username registry, and session keys with a cap enforced by the chain are possible.
- **People come back:** medium. Sending, asking and paying requests between people, plus the Morning Earful streak.
- **Real transaction on every use:** partly. Every send, request, payment and contact save is a transaction, but listening to the wallet and the brief are free reads.

### Is it taken
- 0 of 3,876 testnet and mainnet packages touch accessibility, screen readers or voice ("access" matches are permission realms, such as gnoswap/access).
- 0 of 874 recent Gno repos are blind or screen-reader work. The nearest neighbour is a voice credit book for market traders over phone calls (Twilio plus Gno). That is about traders logging debts by phone, not blind users moving money.

### Local test (passed): gnome-tavern/gate6/
- New contact paid too early: refused (NEW_CONTACT_WAIT). Unknown name: refused.
- "Send 5 GNOT to MUM" forwards the GNOT sent with the call.
- Mum asks Ada for 2.5 GNOT. Wrong amount, wrong name and paying twice are all refused, and the right payment goes through.
- The page reads "You sent 2 point 50 GNOT to mum for groceries." and so on.
- Gas about 10M for the whole test. Evidence in gate6/EVIDENCE.txt.
- Not yet proven: testnet deploy, a balance check on the receiver, the direct-call guard (left out in the test), Adena with a screen reader, and session keys.

### Demo story (about 4 minutes)
1. The screen wall: a screen reader on a normal wallet pop-up reads "button, button, g1x7…". Use his PRD sources.
2. The new way: screen reader mode on Earshot. "Send 5 GNOT to Mum." Read-back, two confirms, Adena signs, and she hears the tx hash read back short.
3. Break it: "send 50 GNOT to Support" (a contact saved a minute ago) is refused with a reason she hears: "Support is a new contact. You can pay them after a short wait."
4. Ask and pay: Mum asks for 2.5 GNOT for groceries, Ada hears it and pays by request number.
5. No app needed: open the gno.land page for the realm with a screen reader. It reads plain sentences.
6. Close: "Gno already had wallets. What it lacked was one you can use with your eyes closed."

### Can it ship
- **Testnet by Wed Dec 16, 2 AM Lagos (about 26 hours from now):**
  - The realm: half a day.
  - Swapping the Solana wallet code for Adena (connect, sign a call with GNOT attached) and Gno reads (balance, Render): most of a day.
  - Reusing Earshot's voice and screen reader parts saves the most time.
  - The Solana trading screens get cut.
- **Mainnet by Fri 2 AM:** realistic if testnet works Tuesday.

### The catch
- Adena's signing pop-up is the step a blind user must get through, and no one has said whether it works with a screen reader. If it doesn't, the voice flow ends at a wall. Session keys would remove most pop-ups, but that is unchecked.
- Listening is free. Only sends, asks, pays and contact saves are transactions.
- Gno mainnet is small (about 1,464 active wallets) and has almost no blind users yet, so the "users" score rests on the demo and the story more than live numbers.
- It is smaller than the Solana Earshot: no trading by Wednesday.

### Verdict: go, if one check passes tonight
Go, if a 15-minute check passes first: install Adena, connect it to a test page, and try approving one call with a screen reader on (VoiceOver on a Mac or NVDA on Windows). If the pop-up can be read and approved, build it. If it can't, try one session-key send with gnokey on testnet. If that fails too, it's a no-go, because the whole promise breaks at the signing step.

Sources: Earshot PRD sources 1 to 3 (crypto.news on visually impaired users; WebAIM 2025 wallet testing; Zhou et al., USENIX SOUPS 2023 https://www.usenix.org/conference/soups2023/presentation/zhou). Gno source: tm2/pkg/std/account.go (session SpendLimit, ExpiresAt, AllowPaths), gno.land/pkg/gnoland/allow_paths.go, gnolang/gno PR #5614 (gnokey session support, merged May 12 2026).

### Adena check (Dec 15, around 12:40 AM Lagos)

His choice (Dec 15, 12:10 AM Lagos): "Check Adena first". I read Adena's public source code (onbloc/adena-wallet, newest commit Dec 14 2026). I didn't install anything.

**Verdict: probably usable with a screen reader, but rough. Only a real VoiceOver or NVDA test can settle it. Session keys mean a blind user may only need the pop-up once.**

What the code shows about the signing pop-up (packages/adena-extension/src/components/molecules/approve-transaction):
- Good: Approve and Cancel are real HTML buttons with text labels, so a screen reader should announce "Approve, button", and Enter or Space should press it.
- Good: the realm, the function name and the arguments are plain text, each with a label next to it ("function", "send", "arg1").
- Rough: the amount shows raw, as "5000000ugnot", inside edit boxes whose labels aren't linked to them, so a screen reader may just say "edit text, 5000000ugnot". There are also info tooltips, and the site logo is labelled "logo img".
- Risk: if the user edits any argument in the pop-up, Approve turns into a "Hold" button that needs a 3-second mouse press. It has no keyboard handler, so a keyboard or screen reader user could get stuck. It only appears after an edit, so Earshot should tell users not to edit there.
- Thin overall: 28 aria-labels across 711 screen files. Nobody has ever filed an accessibility, screen reader or keyboard issue on Adena's GitHub (0 results), so nobody has tested it.
- Unknown from code: whether the pop-up window takes keyboard focus when it opens.

Session keys, the bigger find:
- Adena already supports Gno session keys. It can create, revoke and revoke-all sessions, has a "Manage sessions" screen, and its SDK can build MsgCreateSession. Its list of chains where sessions are switched off is empty, so all chains are allowed on the wallet side.
- Adena even runs an "agent" mode where AI agents act through session accounts, with a default lifetime cap of 10 GNOT and at most 7 days.
- So Earshot can ask Adena once to create a session limited to the Earshot realm, with a daily spend cap and a 7-day expiry. After that, Earshot signs voice sends with its own session key in the browser, with no pop-up. The chain refuses anything over the cap.
- Not checked: whether Gno testnet and mainnet accept session messages. This sandbox can't reach rpc.gno.land or the testnet RPC. This is the first thing to test when the build starts.

Fallbacks if the pop-up doesn't work:
1. Session route: the one-time approval can be done with a sighted helper, or with gnokey in a terminal (gnokey has session support since PR #5614, and terminals work well with screen readers). Every daily send after that needs no pop-up.
2. Read-only Earshot (hear the wallet, hear requests) for anyone who can't sign yet.

Go/no-go now: **go.** The pop-up looks usable for the one-time setup, and session keys remove it from daily use, which also makes a stronger "only on Gno" demo ("the chain itself enforces her daily limit"). The first build step is creating one session on testnet. If testnet refuses session messages, fall back to the pop-up on every send and keep the warning about editing.

Steps for him to try it himself (about 10 minutes):
1. In Chrome, install Adena, make a throwaway wallet, and switch it to testnet.
2. Turn on a screen reader: on a Mac press Cmd+F5 for VoiceOver; on Windows install NVDA (free) and start it with Ctrl+Alt+N.
3. In Adena, start a send of a tiny amount to your own address. With Tab and the screen reader, listen for whether it reads the amount, the address, "Approve, button" and "Cancel, button", and whether Enter approves.
4. Note anything it reads as "button" with no name, or anything you can't reach with Tab.
This tests Adena's screens in general. The exact pop-up a website opens gets its own check once the Earshot test page is up on Tuesday.

### Hackathon rules on reusing earlier work (read Dec 15, around 12:45 AM Lagos)

Source: DoraHacks Gnome Tavern page, Details tab (with Terms and Conditions) and Ask Question tab, read in the browser. The Q&A tab has no questions posted. 704 builds, 891 hackers listed.

Verdict: allowed, in writing.

Exact lines:
- Eligibility and Rules: "Projects started before the program can enter if they meet the requirements above. A project can receive only one upfront prize."
- Terms 2: "Projects started before the Hackathon may be submitted if they meet these requirements. Each project may be submitted only once, except that a project that did not pass initial internal scoring may be resubmitted as an improved version, which replaces the earlier submission. A team may submit more than one distinct project."
- Terms 3 (Original Work): "Submissions must be your own work. Open source libraries and third party components may be used if their licenses allow it and they are credited. Duplicate, copied, or mass generated entries will be disqualified."
- Terms 8: "Plagiarism, harassment, manipulating usage numbers, submitting malicious code, or providing false information will result in disqualification and loss of any prize."
- Requirements: "A genuine Gno component, such as a realm or package" and "Not eligible: ... projects without a real Gno component; and duplicate, copied, or mass generated entries."

Not stated: nothing about a project that was also entered in another hackathon. "Copied" sits next to "your own work" and "plagiarism", so it means someone else's work, not his own earlier app.

What this means for Earshot on Gno:
- His own Solana Earshot app can be the base. The Gno realm is the required "genuine Gno component" and must be real, deployed on testnet and mainnet.
- Credit open-source parts (Jupiter, Adena SDK and so on) in the README.
- Say plainly what existed before and what is new, so nothing reads as "false information".

Suggested README / submission line:
"Earshot started before Gnome Tavern as a voice-first Solana wallet (also entered in Long Tail). Everything on Gno is new for this hackathon: the earshot realm (contacts by spoken name, new-contact wait, payment requests, plain-text page), the Adena connection and the session-key daily cap. The Solana parts are reused and marked as such."

Other facts from the page worth knowing:
- Second and final free GNOT batch: builds that pass screening by Dec 16, 01:00 UTC (2 AM Lagos) get GNOT by Dec 16, 13:00 UTC. Later builds must buy mainnet GNOT themselves.
- Judges review the mainnet deployment as the final version. Mainnet paths are permanent.
- Retention prize checks realm calls made directly (500 by month 3), unique addresses (50 by month 3), monthly active (20), and at least one other project importing or using it.

### Voice browser for any Gno app: testnet check (Dec 15, around 1 AM Lagos)

Idea: Earshot reads any Gno app's page aloud, lists what you can do there, and sends the action you speak (with confirm twice, scam wait and daily cap around it).

Verdict: PARTLY. The chain gives everything needed, and it is buildable by Wed 2 AM Lagos for a handful of simple apps. "Any Gno app" is too big a promise; simple apps work, complex ones (GnoSwap) don't.

How checked: opened 4 real apps on the testnet site (onyx.testnets.gno.land) in the browser, and read the Gno source (local clone, commit 7bba385, Dec 13) and the Adena source. The shell can't reach the testnet RPC (proxy 403), so nothing was called by script.

1. App pages read aloud
- r/sys/users: two short sentences and two numbers. Reads fine.
- Tavern Quest Board (r/g100nm.../tavernboard): headings, quest titles, rewards. Reads fine, but "Posted by g100nmpspghe9ezlvq280pt026n2unzkxyeqeq0u" must become a @name or "an address ending eq0u".
- Tavern Bets (r/g1f32n.../tavernbets): 8 markets as lists. Readable, but long. Needs a summary first ("3 open markets"), "1.000000 GNOT" said as "1 GNOT", UTC times turned into the listener's time.
- GnoSwap pool (r/gnoswap/pool): two tables of fees in base units, bps, pips, tick spacing. Not useful spoken. Swaps also need token approvals and price math. Leave GnoSwap out.
- Fetch path: the RPC query vm/qrender returns the raw page text. gnoweb also serves the raw text when asked for text/markdown (negotiate.go), but gnoweb pages send no CORS header, so a web app should use the RPC.

2. "What can I do here?"
- vm/qfuncs (keeper.go QueryFuncs) returns every exported function with param names and types, e.g. AcceptQuest(cur realm, id uint), Bet(cur realm, marketID int, yes bool). Earshot hides the "cur realm" param.
- vm/qdoc returns the doc comments. On the quest board these are plain English: "AcceptQuest takes an open quest." "CompleteQuest confirms an accepted quest is done and awards renown." Good for speaking.
- The function list does not say which ones are read-only or which take coins. Tavern Bets' Bet takes GNOT, and only its comment says so ("wagers the ugnot attached"). Earshot must ask "how much?" when the comment mentions coins, or always confirm the amount (default zero).
- RPC CORS: default config allows any origin ("*", tm2 rpc/config/config.go). Not confirmed on the live testnet node.

3. Building the transaction
- gnoweb's Actions page ($help) shows, for each function, the realm path, function name, named args and a send field, plus an Execute link. Adena's gno-connect code (inject/message/methods/gno-connect.ts) turns exactly that into a MsgCall: packagePath, functionName, send, maxDeposit, args.
- So Earshot has all it needs: realm + function + args + send amount + storage deposit, signed through Adena's normal call API (Adena's link catcher only works on gnoweb's own allowed sites).
- Session keys can be limited to vm/exec, so the daily cap still works across apps.

4. Is anyone doing this already?
- Testnet code (2,686 realm packages): nothing voice or screen-reader based. Only matches were SVG alt text and chiptune "voices".
- gnoweb itself is already screen-reader friendly (skip link, labelled menus, a11y tests) and has an "Ask AI" button that sends a prompt to an outside assistant. gnomcp (mcp.gno.dev) lets AI agents call realms. Neither speaks, listens or guards spending.
- So the gap is the voice and the safety, not the access. Say that honestly: "gnoweb made Gno apps readable; Earshot makes them hearable and safe to act on by voice."

Catch
- Messy pages (tables, raw addresses, base units) need a cleaning step; a small model or rules can do it.
- Turning "bet one GNOT yes on the Bitcoin market" into Bet(7, true) with 1 GNOT needs the voice parser to match spoken words to function and args. An LLM call with the function list and comments does this well; it needs a strict read-back before signing.
- Coins and storage deposits aren't in the function list.
- About 7% of testnet realm packages (201 of 2,686) use action links in their pages; most don't, so the function list is the main route.

Buildable by Wed 2 AM Lagos?
- Yes for a demo on 3 to 4 simple apps: quest board, Tavern Bets, r/sys/users, plus Earshot's own realm. Web app: browser speech in and out, RPC qrender/qfuncs/qdoc, LLM to clean pages and match commands, Adena to sign.
- Not for GnoSwap or "every app" polish.
- Riskiest step to test first: a browser fetch of vm/qfuncs from a web page on testnet (CORS), then one Adena-signed call to the quest board.
