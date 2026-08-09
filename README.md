# IT Security Basics — Playground

Interactive security laboratory for the bachelor's course **IT Security Basics**.
Don't just explain a security problem — let the student experience it.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint     # oxlint
```

## What is implemented

- Landing page (one question: *what is this playground?*)
- Class navigation (8 classes; classes 2–8 are marked *Coming soon*)
- **Class 01 — Cyber Attack Simulator** (complete):
  1. Understand NovaTech (system map + CIA)
  2. Reconnaissance
  3. Phishing / initial access
  4. Exploitation, persistence, C2
  5. Actions on objectives
  6. Defense builder (budget, controls, placement)
  7. Attack replay with per-stage outcomes
  8. Before/after comparison + explanation
  9. NIST CSF mapping + scenario check
  10. Completion with local progress
- Internal `/design-system` route documenting all shared primitives.

## Structure

```
src/
  data/classes.ts          # course structure (8 classes)
  design-system/           # Button, Panel, Status, Skeleton, EventLog, State, Progress
  labs/class-1/            # the complete lab (data, engine, state, steps, styles)
  layouts/AppShell.tsx     # shell + drawer navigation
  pages/                   # landing, classes, about, 404, design system
  state/progress.ts        # local progress (localStorage)
```

The lab is a modular unit: `types.ts`, `data.ts`, `engine.ts` (pure simulation),
`state.ts` (reducer), and ten `steps/`. Future classes can reuse the shell,
design system, and simulation patterns without touching existing code.

## Design system

Read `style-guide.md` before changing any UI. Every color, size, radius,
spacing value and recurring action verb is defined there and exposed as CSS
tokens in `src/styles/tokens.css`.

## Safety

Everything is fictional and fully client-side. No real systems are contacted,
no real phishing or scanning happens, no code executes — the attack is a
deterministic simulation driven by `engine.ts`.