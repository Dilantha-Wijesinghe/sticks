# 🚬 Sticks

A retro-pixel **cigarette tracker**. Count your sticks, watch a pixel ashtray fill
up, and see exactly what they cost — daily, weekly, monthly, or over any date range.

Everything lives **on your device** (localStorage). No backend, no accounts, no
tracking. Move your data between devices with a one-tap JSON **export / import**.

## Features

- **One-press logging** — tap *Smoke one* to log your default cigarette; long-press
  to pick another. Each log drops a pixel butt into the ashtray.
- **Configurable cigarettes** — name, price, style and colours, so every type is
  visually identifiable. Prices are **snapshotted at log time**, so historical cost
  stays accurate even after you change a price.
- **Costs & analysis** — totals and **averages per day / week / month / range**,
  a cost-over-time chart, busiest hour, and a cost-by-cigarette breakdown.
- **Calendar heatmap** — a month grid coloured by how much you smoked; tap any day
  for its detail.
- **Export / import** — versioned JSON backup; import as **replace** or **merge**.
- **Two themes** — Paper (light) and CRT (dark). Mobile-first, responsive, fast.

## Stack

Next.js (App Router, **static export**) · TypeScript · Tailwind CSS v4 ·
Zustand (+ `persist`) · date-fns · zod. Visuals are hand-built pixel SVG sprites —
no chart library, no 3D, tiny bundle.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run test     # vitest — core stats/aggregation tests
npm run build    # static export to ./out  (deploy anywhere)
```

## Project layout

```
src/
  app/                 routes: / (Today), insights, calendar, cigarettes, settings
  components/ui/        design-system primitives (PixelButton, Card, Chip, Modal…)
  components/visuals/   PixelArt, CigSprites, Ashtray, SmokePuff, PixelBarChart, icons
  components/shell/     AppFrame, tab bar, theme sync, splash
  features/             one folder per screen
  store/                zustand store, hooks, hydration gate, seed
  lib/                  stats, date, currency, io, validation, feedback helpers
  types/                domain models
```

Built with care. Your data is yours — keep a backup. 🩶
