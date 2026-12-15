# Claude Code starting prompt — Earshot on Gno

Paste everything inside the box below into a new Claude Code session in the cloud, started on the repo `london160771/earshot-gno`.

```
You are building Earshot on Gno in the repo london160771/earshot-gno. The docs are already in this repo.

Read these first, in this order, and follow them:
1. CLAUDE.md (your working rules)
2. PRD.md (the only source of truth for requirements; start with §0, then §27 for phases)
3. PROJECT_STATE.md (where things stand)
4. ROADMAP.md §5 (the planned points where you must stop for me)
5. STORY.md and docs/reference/ (the approved story, the earlier realm test and the Gno research notes)

What it is: a multi-user, voice-first Gno wallet. Anyone connects their own Adena wallet and gets their own contacts, payment requests, history and daily cap, keyed by their own address in the realm. It reads simple Gno apps out loud, turns each app's on-chain action list into a spoken menu, and signs through Adena only after a full read-back and two confirmations. Hackathon: Gnome Tavern on DoraHacks.

How you work (my standing instructions):
- You run in a cloud environment. Build continuously, one phase at a time, in PRD §27 order, starting with Phase 0.
- After each phase, check it against the docs (its PRD §27 acceptance criteria and the PRD sections it cites) and run `npm run verify` (plus `npm run test:realm` when the realm changed). Read the real output.
- If the phase matches the docs: update PROJECT_STATE.md, commit, and push to GitHub (main branch of earshot-gno), then start the next phase straight away. Don't wait for me.
- If it doesn't match: fix it first. Never move on with a failing phase.
- Stop ONLY when I must do something by hand (ROADMAP.md §5 lists the planned ones: Adena and testnet GNOT, realm deploys, Vercel, screen reader test, recordings, DoraHacks). If it doesn't block you, add it to PROJECT_STATE.md §11 and keep building. When you must stop, give me a very simple guide: numbered steps, plain words, exact links, exactly what to click and paste, and exactly what to send back to you.

Hard rules:
- Never touch the Solana repo london160771/earshot or its deploys. Clone it read-only into a temporary folder outside this repo only to copy files: `git clone --depth 1 https://github.com/london160771/earshot.git /tmp/earshot-src`. Copy files without its .git folder. Never add it as a remote, never push to it, never open a PR on it.
- No AI, no LLM, no API keys. No backend server, no database.
- Gno code only in gno/ (realm) and client/src/gno/ (web code).
- You never deploy, never submit on DoraHacks, never spend GNOT. I do those with your guides.
- Never invent blind users, quotes, tx hashes, test counts or source links. Keep the [link to verify] placeholders in the README until I give verified links.

Phase 0 first step: copy the Solana Earshot app in, remove every Solana, Jupiter, CoinGecko and server part (PRD §13 "Removed"), get `npm run verify` green, then run Gate 0 (PRD §16) starting with a hidden /gate page that fetches vm/qrender, vm/qfuncs and vm/qdoc for the Tavern quest board from the Gno testnet RPC in the browser. Record raw results in PRD §16.

Time matters: the rough entry must be ready before Tuesday 15 Dec, 10:00 PM WAT (screening closes Wed 16 Dec, 2:00 AM WAT). Phases 0 to 4 are for today.
```
