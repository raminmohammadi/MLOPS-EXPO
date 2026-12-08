# MLOps Expo Chapter 7

Elegant expo website for showcasing the Chapter 7 team projects (December 8, 2026) and collecting live audience votes. Built with Next.js 16, Tailwind CSS, and deployed on Vercel.

## Features

- **Team grid** — every team shown as a card with its team number and product name (no logos, no demo videos)
- **One section** — all teams appear together in a single voting window
- **QR voting** — click a team to open its vote panel with a unique QR code linking to `/vote?teamId=…`; attendees scan it on their phone
- **Northeastern-only** — only `@northeastern.edu` and `@neu.edu` email addresses may vote (enforced server-side)
- **One vote per person** — each email may cast exactly one vote, for a single team; a second attempt is rejected (409 Conflict)
- **Timed window** — voting is open **9:00 AM – 1:00 PM EST on December 8, 2026**; the server rejects any vote outside that window
- **Live leaderboard** — once voting closes, the "Top 5" tab polls `/api/teams` every 5 seconds and renders a live bar chart sorted by vote count

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Before the Expo — Checklist

### 1. Confirm team data

Edit `lib/teams.json`. Each entry is just a team number and product name:

```json
{ "id": 1, "name": "Meridian" }
```

### 2. Confirm the schedule

`lib/schedule.ts` holds the single voting window (9:00 AM – 1:00 PM EST) and the event date. Adjust there if the timing changes.

### 3. Deploy to Vercel

```bash
npx vercel --prod
```

The `/vote` URL is built automatically from `window.location.origin`, so QR codes point to the correct production domain with no extra configuration.

## Project Structure

| Path | Purpose |
|---|---|
| `lib/teams.json` | All team entries (team number + product name) |
| `lib/schedule.ts` | The single voting window, event date, and phase logic |
| `lib/email.ts` | Northeastern email eligibility rule (client- and server-safe) |
| `lib/store.ts` | File-based vote counter + one-vote-per-email enforcement |
| `app/page.tsx` | Main page — team grid and Top 5 tab |
| `app/vote/page.tsx` | Server-rendered voting page (reads `teamId` from query string) |
| `app/api/teams/route.ts` | `GET` — returns all teams sorted by vote count |
| `app/api/vote/route.ts` | `POST` — records a vote; gates on window, email domain, and duplicates |
| `components/TeamCard.tsx` | Individual team card (number + name) |
| `components/VoteModal.tsx` | Vote panel with QR code and vote button |
| `components/VoteForm.tsx` | Email form with success / already-voted / ineligible states |
| `components/Leaderboard.tsx` | Live Top 5 leaderboard with polling |

## A Note on Vote Persistence

Votes are stored in a JSON file under `/tmp` within the running Node.js process. For a single-day expo with steady traffic (Vercel keeps the lambda warm) this works perfectly — no database setup required.

If you ever need votes to survive server restarts or scale across multiple instances, only `lib/store.ts` needs to change. Replace `recordVote` and `getVotes` with calls to any key-value store (Redis, Postgres, etc.) — no other file needs to be touched.

## Deploy on Vercel

```bash
npx vercel --prod
```
<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
@AGENTS.md
