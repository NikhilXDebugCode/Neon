# NEON Universe — Frontend Web Prototype

A polished, responsive **frontend-only** React + Vite + Tailwind CSS recreation of the **NEON Universe** learning app for Classes 1–10, built with all requested UI/UX improvements.

> **Note:** This is a frontend prototype using local React state and structured mock demonstration data (`src/data/mockData.js`). No backend server, database, or real payment gateway is connected.

## Screens Included

1. **Login** — Phone/Email toggle, demo OTP flow, quick demo profiles, and create-profile flow.
2. **Student Profile & Avatar Selection** — 12 illustrated avatars (`All`, `Kids (1–4)`, `Junior (5–7)`, `Senior (8–10)`), name editing, and real photo upload with circular crop/zoom/pan.
3. **Class Selection (Classes 1–10)** — Enrolled vs Currently Exploring distinction with pastel icon-coded grade cards.
4. **Home Dashboard** — Aligned header, Learning Journey achievement cards, Today's Video preview, interactive Brain Byte trivia, Explore grid, and Free For You resources.
5. **Profile & Account Menu** — Switch student profiles, separated **Student** & **Parent** sections, and Logout confirmation dialog.
6. **My Course** — Select Class dropdown, unclipped `Academics / Olympiad / Mental & Vedic` tabs, Course Detail plan selector (`Super Pack / Term / Regular`), expandable chapters, and simulated checkout exit dialog.
7. **Test & Assessment** — Class dropdown, honest empty states (no invented release dates), 6-step *"How to take a test"* guide, and interactive timed quiz runner.
8. **Playground** — Illustrated game cards (`Neon Runner`, `Timbu's Market`, `Fibon's Sequence Quest`, `Arkham's Geometry Dash`) with class filtering, `Notify Me` toggles, and a playable Neon Runner Math Sprint mini-game.
9. **Report Card / Parent Dashboard** — Recharts analytics synced across `Today / Week / Month / All`, 6 KPI summary cards, Class Preparation bar, expandable performance & chapter accordions, Print/PDF view, and empty state preview.

## Tech Stack

- React 18
- Vite 6
- Tailwind CSS v4
- Lucide React icons
- Recharts

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Vercel Deployment

Configured via `vercel.json` (`framework: "vite"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, SPA rewrites enabled).
