# IT Security Basics Playground — Complete Project Brief

## Overview

An interactive security laboratory for bachelor's Informatics students. 8 classes, each a fully interactive simulation. Students don't read about security — they run attacks, configure defenses, investigate incidents, and see consequences immediately.

**Tech:** React 18 + TypeScript + Vite + Vitest (232 tests) + localStorage + i18n (EN/DE)
**Design:** Single muted dark navy base (`#0C1117`), single warm amber accent (`#D6A05C`), no rainbow colors, no emoji
**Safety:** Fully client-side, all data synthetic, no real networks/attacks/credentials

---

## Architecture

### Three-layer model
```
User clicks a lab
      │
      ▼
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  React UI   │────▶│  Pure Logic  │────▶│  Visual      │
│  Component  │     │  Engine      │     │  Feedback    │
│  State via  │◀────│  (tested)    │◀────│  (glow,      │
│  Reducer    │     │  Deterministic│    │   animation) │
└─────────────┘     └──────────────┘     └─────────────┘
      │                                         │
      ▼                                         ▼
localStorage                               Design Tokens
(persists progress,                        (single accent,
 never credentials)                        CSS variables)
```

### Interactivity model
Every lab follows: **Briefing → Predict → Act → Observe → Explain → Challenge**
Wrong answers teach. Incorrect paths show consequences first, then explanation. Nothing is a quiz.

---

## Project Structure
```
src/
  data/classes.ts              # 8 class definitions (status, titles, routing)
  design-system/               # Button, Panel, Status, Skeleton, EventLog, Progress, State
  i18n/                        # dictionaries.ts + c1-8-en.ts + c1-8-de.ts
  layouts/AppShell.tsx         # Header, drawer, footer, theme, lang, font controls
  pages/                       # Landing, Classes, About, DesignSystem, NotFound
  state/progress.ts            # Cross-class localStorage progress (useStudentProgress)
  styles/                      # tokens.css, global.css + 14 effect layers
  labs/
    class-1/                   # 9 labs — Intro to IT Security
    class-2/                   # 12 labs — Cryptography
    class-3/                   # 11 labs — PKI, Certificates & Hashes
    class-4/                   # 9 labs — Password Security, MFA & Access
    class-5/                   # 9 labs — Malware & Social Engineering
    class-6/                   # 11 labs — Firewalls & Perimeter Security
    class-7/                   # 11 labs — Secure Communications
    class-8/                   # 9 labs — Jobs in IT Security (career exploration)
```

### Each class follows this internal structure:
```
class-N/
  types.ts          # MilestoneId, TOTAL_LABS, LabState, LabAction
  state.ts          # reducer + localStorage + awardScore + load/save/clear
  data.ts           # synthetic datasets, scenarios, lab definitions
  copy.tsx          # i18n hook (useClassNCopy)
  components/
    LabFrame.tsx    # kicker, title, guidance, completed badge, Callout, SimBadge, Hint
  labs/
    *.tsx           # one file per lab screen
  logic/
    *.ts            # pure TypeScript engines, fully tested
    *.test.ts       # vitest tests
  styles/
    cN.css          # class-specific styles
  styles.css        # @import './styles/cN.css'
  i18n.test.ts      # verifies EN/DE key mirrors + all t() keys resolve
  index.tsx         # chrome, rail, renderStep switch, reducer, progress recording
```

### State management pattern
- `LabState` — step, unlocked, completed[], milestones[], isFocus, complete, outcome counters
- `LabAction` — GOTO, COMPLETE_LAB, SET_*/ADD_* counters, FOCUS, RESET
- COMPLETE_LAB sets `step: Math.min(TOTAL, action.step + 1)` for auto-advance
- `awardScore()` maps milestones to 0-100 score
- `useEffect` on `state.complete` calls `recordResult(classId, score)`

### Registration pattern
1. Import `ClassNLab` in `App.tsx`, add `<Route path="class/N/lab">`
2. Import `./labs/class-N/styles.css` in `main.tsx`
3. Change `status: 'coming-soon'` to `'available'` in `data/classes.ts`
4. Import `cNEn`/`cNDe` in `i18n/dictionaries.ts`, add `cN: cNEn/cNDe` to both `en` and `german` dicts
5. Write `cN-en.ts` and `cN-de.ts` i18n dicts
6. Write `i18n.test.ts` to verify key mirrors

---

## Design System

### Tokens (src/styles/tokens.css)
- Base: `#0C1117`, Surface: `#121A23`, Surface-2: `#16202B`
- Text: `#EDF3F8`, Muted: rgba(237,243,249,0.64), Faint: rgba(237,243,249,0.48)
- Accent: HSL-driven (`--accent-h: 36, --accent-s: 55%, --accent-l: 60%`)
- Accent bright: same HSL +14% L, Accent soft: color-mix 16%, Accent border: color-mix 42%, Accent glow: color-mix 30%
- Glass: bg `rgba(18,26,35,0.55)`, border `rgba(237,243,249,0.12)`, backdrop-filter blur(14px)
- Typography: system font stack, --font-mono for code/logs
- Spacing: 4px base unit, --space-1 through --space-9
- Radius: --radius: 10px (single value)
- Motion: --ease-out: cubic-bezier(0.2,0,0,1), --dur-fast: 0.18s, --dur-med: 0.32s
- Light theme: `[data-theme='light']` — warm paper tones, same accent HSL but adjusted for contrast
- Accent presets: `[data-accent='teal/blue/violet/rose/green']` — repoints HSL base

### Icons: `lucide-react` exclusively, default size 18, stroke 1.5
### Buttons: `.btn--primary` (accent fill), `.btn--secondary` (border), `.btn--ghost`, `.btn--sm`
### Status: `.status--accent`, `.status--neutral`, `.status--muted`, `.status--blocked`
### Tags: `.tag`, `.tag--accent`, `.tag--high`, `.tag--neutral`, etc.
### EventLog: mono terminal-style log with `.event-log__line--info/warn/alert/ok`

### Global classes (reusable across all classes):
- `.c2-panel` — bordered surface container
- `.c2-pane` — vertical spacer
- `.c2-list` / `.c2-list__item` — bullet list
- `.c2-chain` / `.c2-chain__item` / `.c2-chain__dot` — step chain
- `.c2-expand` / `.c2-expand__toggle` / `.c2-expand__body` — accordion
- `.c2-options__btn` — Q&A answer button (styled globally)
- `.c2-rail` / `.c2-rail__item` — progress rail
- `.c2-chrome` — chrome area
- `.c2-heroq` — hero question (icon + heading)
- `.c2-result` — result panel (accent bordered)
- `.c2-quiz` — quiz wrapper
- `.c3-pool` / `.c3-pool__item` — option pool buttons
- `.c4-modes` / `.c4-modes__btn` — segmented tab nav
- `.c4-pool` / `.c4-pool__item` — chip pool
- `.c4-divider` — section divider
- `.callout` — callout panel (accent/neutral tones)
- `.rule-line` — horizontal rule with label
- `.sim-badge` — "SIMULATED" tag
- `.step` / `.step-head` / `.step-body` — lab step wrapper
- `.stack-1` through `.stack-6` — vertical grid gaps
- `.row` — horizontal flex row
- `.grid-2` — two column grid
- `.container` — max-width 1080px centered
- `.field` / `.input` — form field + input
- `.muted` / `.faint` / `.accent-text` / `.text-label` / `.text-mono` / `.text-section` / `.text-hero`

### CSS Effect Stack (14 layers, loaded in this order):
```
tokens → global → panels → buttons → widgets → shell → pages
→ interactive (hover glow, button sheen, Q&A breathe animation)
→ hologram (drifting dot grid, glass shimmer, staggered rise-in, breathing glow, progress shimmer, scanlines)
→ ambient (scroll-aware accent wash, lab glass immersion, cinema bars, panel edge highlight, stack reveals)
→ depth (particles, gradient border, ripple, blur-reveal, button backlight, callout bar)
→ fx (glass depth, frosted bar, specular highlight, edge glow, code laser, icon lift, tab depth)
→ polish (rotating border light, layered shadows, accent pulse dot, hue shift, specular highlight)
→ premium (custom scrollbar, selection glow, focus ring, link underline, glass header/drawer, smooth scroll)
→ grain (film grain overlay, micro-sparkle, list indent, chain dot pulse, divider shimmer, heading expand)
→ glow (light sweep, heading accent line, input focus ring, badge rotate, gradient progress bar, rail underline)
→ spark (3D tilt, spring bounce, sheen text, drawer stagger, accordion chevron, score bar grow, checkbox)
→ aura (floating icons, click pulse, skill matrix, rail dot, result glow, secondary ghost slide)
→ edge (muted text brighten, chain hover, tag lift, fact glow, drawer num, brand rotate, footer pulse)
→ neo (fact float, rail num pulse, back arrow drift, nav underline, page blur-in, event log indent, cert perspective)
```

### Design rules:
- One muted dark base, one accent color — no rainbow, no multiple accents
- No emoji, no decorative gradients, no Matrix rain, no hacker hoodies
- One question per screen, one dominant visual subject
- Motion only when communicating state (prefers-reduced-motion respected)
- Glass/holographic: `backdrop-filter: blur()` + `var(--glass-bg)` + `var(--glass-border)`
- Semantic states via icons, labels, position, text — never color alone
- Apple product precision + security research console feel — but no Apple branding

---

## The 8 Classes

### Class 1 — Introduction to IT Security (9 labs)
- Asset identification, CIA triad, threat model, attack simulation (recon → phish → exploit → persist → objective)
- Defense builder, before/after comparison, NIST CSF mapping
- Uses different state model (no COMPLETE_LAB, uses GOTO directly)

### Class 2 — Cryptography (12 labs)
- Classical ciphers (Caesar, substitution, transposition), brute force break, Kerckhoffs
- AES-GCM symmetric encryption, key exchange problem (MITM), asymmetric keys (RSA, DH)
- Hybrid encryption, SHA-256 hashing, avalanche effect, collisions, HMAC, ECDSA signatures
- Logic engines: `crypto/classical.ts`, `crypto/web.ts` (Web Crypto API)

### Class 3 — PKI, Certificates & Hash Values (11 labs)
- Fake key distribution, certificate explorer (X.509 fields), build certificate chains
- Break chain scenarios, validation checks (8 checks: signature, validity, hostname, chain, trust, constraints, key usage, revocation)
- Revocation (CRL), SHA-256 real hashing, integrity verification, collision lab, final investigation
- Logic engines: `logic/chain.ts`, `logic/hash.ts`, `logic/x509.ts`, `logic/toykey.ts`

### Class 4 — Password Security, MFA & Access Control (9 labs)
- Password strength analyzer (entropy estimate, pattern detection), ranking exercise
- Attack strategies (dictionary, brute force, stuffing, spraying), reuse experiment
- Storage comparison (plaintext/encrypted/hash/password-hash), fast vs password hash measurement
- Salt & pepper demo, rainbow table, password manager, MFA toggle + decision game
- Authentication vs Authorization matrix, least privilege, default deny engine
- RBAC playground, role creep (37→14), DAC/MAC/RBAC, Bell-LaPadula, Biba
- Final mission: NORTHSTAR LABS — configure 6 dimensions, 7 attack attempts, blast radius score
- Logic engines: `password.ts`, `attack.ts`, `storage.ts`, `salt.ts`, `mfa.ts`, `access.ts`, `rbac.ts`, `models.ts`, `blast.ts`

### Class 5 — Malware & Social Engineering (9 labs)
- Incident investigation: phishing email with clickable suspicious indicators
- 10 SE classification scenarios, human attack surface manipulation techniques
- 8 malware family cases, endpoint behavior analysis log
- Persistence + C2 concepts, attack chain reconstruction (8 stages)
- Defense layers, SE vs malware split, incident response mini-simulation, defense decision
- Logic engines: `social.ts`, `malware.ts`, `chain.ts`, `behavior.ts`, `defense.ts`

### Class 6 — Firewalls & Perimeter Security (11 labs)
- Network map + trust zones, packet inspector (port→service matching)
- Firewall rule builder + default policy, rule ordering challenge
- Stateful firewall + connection state table, DMZ architecture
- IDS (signature/anomaly/policy detection), HIDS vs NIDS, false positives, IDS vs IPS
- SIEM correlation, incident investigation, final firewall configuration challenge
- Logic engines: `firewall.ts`, `stateful.ts`, `ids.ts`, `siem.ts`, `topology.ts`

### Class 7 — Secure Communications (11 labs)
- Unsafe channel simulator (Alice→Eve→Server), secure channel builder (encrypt/integrity/auth toggles)
- TLS handshake (7-step), MITM attack with certificate validation checks
- VPN/IPsec tunnel visualization + debunk, SSH host key verification
- PGP keyring + sign/encrypt operations, S/MIME comparison, protocol selection (8 scenarios)
- Final incident: 7 communication events, defense picking
- Logic engines: `channel.ts`, `tls.ts`, `protocol.ts`

### Class 8 — Jobs in IT Security (9 labs)
- Career radar (5 zones: defend/offensive/design/govern/lead with role pills)
- Role explorer (8 profiles with tabs: overview/tasks/tools/skills/study/misconception)
- Workday timeline, skill matrix (15 skills × 8 roles), 8 role challenges
- Career paths, certification map + myths, career fit assessment (6 questions)
- Career result + reflection, personalized career card
- Logic engines: `assessment.ts`

---

## Development Commands
```bash
npm install          # install dependencies (Node 18+)
npm run dev          # start dev server at localhost:5173
npm run build        # production build to dist/
npm run preview      # preview production build
npm test             # run all 232 tests (vitest)
npm run lint         # run oxlint (0 errors, 4 pre-existing warnings)
```

## Common Conventions

### i18n
- Keys use dot notation: `t('cN.section.key')`
- Dynamic keys via concatenation: `t('cN.section.' + variable)` or template literals: `` t(`cN.section.${id}`) ``
- German mirrors every English key under same path
- `i18n.test.ts` uses `?raw` imports to verify all `t('cN.*')` calls resolve
- Never use arrays in Dict values — use indexed objects: `{ '0': '...', '1': '...' }`

### Continue button
- Each lab component has a Continue button that calls `onComplete()`
- `COMPLETE_LAB` in state.ts auto-advances: `step: Math.min(TOTAL, action.step + 1)`
- Continue button visibility depends on lab completion conditions (e.g., all phases done)
- All state.ts files use this auto-advance pattern (C1 uses GOTO instead)

### Naming issues to avoid
- No em dashes (—) anywhere — use commas instead
- No en dashes (–) — use hyphens
- All i18n keys must exist in both EN and DE dicts
- Use `className="input"` on all `<select>` and `<input>` elements
- Use `c2-options__btn` on all Q&A answer buttons for consistent global styling

### Lab clarity pattern
- Add a `Callout tone="neutral"` with "How to complete" guidance at the top of complex labs
- List the steps needed: "1. Do X, 2. Do Y, 3. Click Continue"
- Use the `useEffect` pattern for auto-completion: `useEffect(() => { if (allDone && !isDone) onComplete() }, [allDone, isDone, onComplete])`
- Add "status" tag indicators showing progress: `1. Brute force done`, `2. Kerckhoffs done`

---

## What NOT to do
- Do NOT add new colors, new accent presets, new icon libraries
- Do NOT create a new design system or component system
- Do NOT change the navigation model or global layout
- Do NOT use emoji, decorative gradients, rainbow colors, Matrix rain
- Do NOT add real network scanning, real malware, real credentials
- Do NOT use em dashes in copy
- Do NOT add new dependencies without checking existing ones first
- Do NOT create duplicate components — check `design-system/` and previous classes first
- Do NOT break existing classes (all 8 must keep working)
