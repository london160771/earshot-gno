# ROADMAP — Earshot on Gno

> The parking lot, plus the list of planned manual stops.
> Any idea that is not in the current PRD scope goes in §2 — never into the build.
> Nothing in §2–§4 gets built until it moves into `PRD.md` (§26 scope + §27 phases) with Adesope's approval.

---

## 1. How to use this file

- **Agents:** when an idea comes up mid-phase, add one row to §2 and mention it in the build log. Do not build it.
- **Agents:** when you reach a manual stop in §5, check whether it really blocks you. If not, add it to `PROJECT_STATE.md` §11 and keep building. If it does, stop and give Adesope the very simple guide.
- **Adesope:** review after submission. Promote an idea by adding it to the PRD, then delete its row here.

## 2. Parked ideas

| Date | Idea | Why it came up | Why parked | Value later (H/M/L) |
|---|---|---|---|---|
| 2026-12-15 | GnoSwap and other complex apps by voice | Voice browser check | Tables of base units, approvals and price math; not speakable safely by Dec 18 | H |
| 2026-12-15 | A "read-back profile" package Gno apps can import, so any app can describe its actions and coins for safe speaking | Coins aren't in qfuncs; complex apps need it | Needs other apps to adopt it | H |
| 2026-12-15 | Merge with Solana Earshot: one app, network switch | His merge question | Both apps are being judged; merge after both judgings | H |
| 2026-12-15 | Morning Earful for Gno (balance, requests waiting, last activity in under a minute) | Existing Earshot feature | Not P0; time | M |
| 2026-12-15 | Decline a payment request | Requests flow | Not needed for the demo | M |
| 2026-12-15 | Private contacts (not public on chain) | Contacts are public | Needs encryption or off-chain storage; no backend in this build | M |
| 2026-12-15 | Mobile wallet support on Gno | Solana Earshot has mobile wallets | Adena is a desktop Chrome extension first | M |

## 3. After the hackathon / next version

**Next (most valuable, do first):**
1. Test with blind and low-vision users; fix what they find.
2. Read-back profile package for complex apps (GnoSwap first).
3. Merge with Solana Earshot.

**Later:**
- More languages and voices.
- Work with Adena on screen reader fixes in its pop-up (amount labels, the "Hold" button).

**Probably never (and why):**
- AI guessing what you meant with money. Rules or ask again.

## 4. Future story

- **Who will need this next:** blind and low-vision crypto users; every new simple Gno app gets voice on day one.
- **Funding or follow-on:** Gno.land grants (to check); retention prize needs real use over three months.
- **What we'd say to judges:** "Next, any Gno app can publish how to speak its actions safely, and Earshot reads it."

## 5. Planned manual stops (Adesope does these by hand)

The coding agent builds continuously in the cloud and stops only at these points. Each time, it gives a very simple numbered guide and says exactly what to send back.

| # | When | What Adesope does | Blocks? |
|---|---|---|---|
| M1 | Before Phase 0 | Create the GitHub repo `earshot-gno` (DONE Dec 15) and start the Claude Code cloud session on it | Yes |
| M2 | Phase 0 | Install Adena in Chrome, make a throwaway wallet, switch it to the Gno testnet, get free testnet GNOT from the faucet, send the agent the address | No (can wait until Phase 2) |
| M3 | Phase 0 | Try one Adena-signed call from the `/gate` page (Gate 0 item 2) and, if offered, create a test session key (Gate 0 item 3); report what happened | No until Phase 3 |
| M4 | After Phase 1 | Deploy the realm to testnet with the agent's gnokey guide; send back the realm path and tx hash | Yes for Phase 3 testnet runs |
| M5 | Phase 2 | Create a Vercel project from the `earshot-gno` repo (new project, not the Solana one); send back the live link | No until the rough entry |
| M6 | Phase 3–4 | Run the testnet send / ask / pay / take-quest flows once by voice; send back the tx hashes | Yes for marking those phases verified |
| M7 | Phase 3–4 | Screen reader check: NVDA or VoiceOver on the read-back and the Adena pop-up | No |
| M8 | Before Tue 10 PM WAT | Record a rough screen video; submit the rough DoraHacks BUIDL (short description from STORY.md, repo, testnet link, live link) | Yes (screening Wed 2 AM) |
| M9 | Phase 7 | Get mainnet GNOT (free batch if screening passed; buying is his call) and deploy the realm to gnoland-1 with the agent's guide | Yes for mainnet |
| M10 | Phase 7 | Add verified links for the Staffen, McGee and ACM CHI 2023 sources | Yes before the README is final |
| M11 | Phase 7 | Record the final demo video (PRD §22) and update the DoraHacks entry with the mainnet link | Yes |
| M12 | Optional | Register a Gno @name for himself (only if he wants the realm under a name, PRD §33 Q1) | No |
