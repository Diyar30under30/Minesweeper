# 💣 MindSweeper

**A probability-thinking training platform built on Minesweeper.**

> Not just another Minesweeper clone — a tool for training logical deduction and probabilistic reasoning.

---

## What is it?

MindSweeper reframes Minesweeper as a **cognitive training tool**. The core insight: Minesweeper is fundamentally a constraint-satisfaction and probability problem. Every move teaches you to think like a probabilist. We lean into that.

## Who is it for?

- People who want to sharpen logical thinking in short sessions
- Competitive players chasing leaderboard spots
- Anyone who enjoys the daily ritual of a timed puzzle challenge

## Features

### Core Game
- **Full Minesweeper logic** — mine generation, cascade reveal, chord reveal (double-click), flags, question marks
- **3 difficulty levels** — Beginner (9×9, 10 mines), Intermediate (16×16, 40 mines), Expert (16×30, 99 mines)
- **First-click safety** — mines are never placed under your first click or its neighbors
- **Timer + mine counter** header

### 🧠 AI Coach
The standout feature. Toggle AI Coach mode to see:
- **Probability heat map** — every hidden cell shows its estimated mine probability (color-coded green→red)
- **Constraint-based solver** — uses numbered cell constraints + subset elimination to find definite safe cells and definite mines
- **Plain-English hints** — "Cell (3,4) is 100% safe — click it!" or "Best guess: only 12% mine chance here"

This makes MindSweeper a *learning tool*, not just a game. Players see the math behind their intuitions.

### 📅 Daily Challenge
- Same board for all players on the same day (seeded RNG by date)
- 16×16, 40 mines — intermediate difficulty
- One attempt per day, result saved locally

### 📊 Statistics
- Win rate, total wins/losses
- Best times per difficulty
- Win streak tracking
- Full game history (last 100 games) with completion percentage

### 🏆 Leaderboard
- Submit your best times with a player name
- Filter by difficulty
- Rank icons for top 3

### UX
- **Dark / light theme** toggle (respects system preference by default)
- **Fully responsive** — adapts cell size to fit any screen; long-press to flag on mobile
- Clean, minimal design with subtle Framer Motion animations

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4** for styling
- **Zustand** for game state
- **Framer Motion** for animations
- **LocalStorage** for persistence (no backend required)
- Pure TypeScript game engine — no canvas, just React

## Business Potential

The "Pro" button is already in the navbar. Potential monetization paths:
- **Custom board skins / themes** (one-time purchase via Stripe)
- **AI Coach Pro** — deeper analysis, move replay, hint history
- **Global leaderboard** — cloud-backed with Supabase, city-based rankings ("Top in Almaty")
- **Subscription** for daily challenge statistics over time + tournament mode

## Running Locally

```bash
cd mindsweeper
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture Notes

The game engine (`src/lib/game.ts`) is pure functional TypeScript — no mutations, every action returns a new board. This makes it trivial to add undo/redo, game replay, or server-side solving.

The AI Coach (`src/lib/probability.ts`) implements:
1. Uniform prior from remaining mines / hidden cells
2. Local constraint propagation from each numbered cell
3. Subset elimination (if constraint A ⊂ constraint B, derive A∖B)
4. Weighted averaging of local estimates

It's not a full CSP solver but handles the vast majority of logical deductions in real games — the same patterns human experts use.

---

*Built for the MindSweeper challenge. Creativity > compliance.*