# IT Security Basics - Playground

An interactive security laboratory for bachelor's Informatics students.

**Do not just read about attacks. Run them, stop them, and rebuild the defenses yourself.**

Every concept in this course is a simulation you can touch. You will investigate incidents, break passwords, configure firewalls, trace malware, establish encrypted channels, and explore cybersecurity careers through interactive labs instead of slides.

<p align="center">
  <img src="demo.gif" alt="IT Security Basics Playground demo" width="100%" style="border-radius: 10px; border: 1px solid rgba(237,243,249,0.1);" />
</p>

---

## What makes this different

A normal security course shows you a diagram. This playground lets you:

- Send a plaintext message and watch an attacker read it in real time
- Build a TLS handshake step by step, then see a MITM attack fail
- Configure a firewall and run 7 attack attempts against your own rules
- Investigate a phishing email by clicking the suspicious parts
- Classify malware behavior from endpoint logs
- Answer 6 questions and discover which cybersecurity role fits your interests

Every action produces a visible consequence immediately.

---

## Architecture

```
User clicks a lab
      |
      v
+-------------+     +--------------+     +-------------+
|  React UI   |---->|  Pure Logic  |---->|  Visual      |
|  Component  |     |  Engine      |     |  Feedback    |
|             |<----|  (tests)     |<----|  (glow,     |
|  State via  |     |              |     |   animation, |
|  Reducer    |     |  Deterministic|    |   status)    |
+-------------+     +--------------+     +-------------+
      |                                         |
      v                                         v
localStorage                               Design Tokens
(persists progress,                       (single accent,
 never credentials)                        no rainbow colors)
```

**Three layers, one contract:**

| Layer | Role | Technology |
|-------|------|------------|
| UI | One question per screen, LabFrame wrapper, progress rail | React, lucide-react icons |
| Simulation | Pure TypeScript engines, zero side effects, fully testable | Vitest (222 tests) |
| Data | Synthetic datasets only. Fictional IPs, domains, emails, users | localStorage, structured i18n |

**Eight classes, one company:** All simulations run inside **NovaTech**, a fictional technology company. You follow its security journey from an open door to a defended organization.

---

## Interactivity model

Every lab follows the same rhythm:

```
Briefing -> Predict -> Act -> Observe -> Explain -> Challenge
```

1. **Briefing** , One question sets the stage
2. **Predict** , What do you think will happen?
3. **Act** , Interact with the simulation
4. **Observe** , See the result immediately
5. **Explain** , Read why it happened (progressive disclosure)
6. **Challenge** , Apply what you learned to a new situation

Wrong answers teach. Every incorrect path shows the consequence first, then the explanation. Nothing is a quiz.

---

## The eight classes

| # | Title | Core question |
|---|-------|---------------|
| 01 | Introduction to IT Security | Can you stop an attack after seeing how it works? |
| 02 | Cryptography | What protects data when it travels? |
| 03 | PKI, Certificates and Hash Values | How does the web know who to trust? |
| 04 | Password Security, MFA and Access Control | How far can one stolen password reach? |
| 05 | Malware and Social Engineering | Can you trace an attack from a human decision to a compromised machine? |
| 06 | Firewalls and Perimeter Security | Can you defend a network without breaking it? |
| 07 | Secure Communications | How do protocols protect data in transit? |
| 08 | Jobs in IT Security | Which cybersecurity role fits the way you like to work? |

---

## Installation

### Requirements

- **Node.js** 18 or later
- **npm** (comes with Node.js)

### Linux and macOS

Open a terminal and run:

```bash
git clone https://github.com/recepbalibey/itsecuritybasics.git
cd itsecuritybasics
npm install
npm run dev
```

### Windows

Open PowerShell or Command Prompt and run:

```cmd
git clone https://github.com/recepbalibey/itsecuritybasics.git
cd itsecuritybasics
npm install
npm run dev
```

The playground opens at **http://localhost:5173**

### Build for production

```bash
npm run build      # creates the dist/ folder
npm run preview    # preview the production build
```

### Run tests

```bash
npm test           # runs all 222 tests across 15 test files
npm run lint       # checks code quality (oxlint)
```

---

## Safety

This is a fully client-side educational simulation. The application:

- Never connects to external systems
- Never scans real networks
- Never sends or stores credentials
- Uses only fictional IPs, domains, emails, and datasets
- All cryptographic operations run locally via the Web Crypto API
- Every attack is a deterministic simulation, not a real tool

---

## Design system

Read `style-guide.md` before changing any UI. Every color, size, radius, spacing value and recurring action verb is defined there and exposed as CSS tokens in `src/styles/tokens.css`.

The visual language uses a single muted dark base with one warm accent color. No rainbow palettes, no emoji, no decorative animations. Motion exists only to communicate state.

---

## Project structure

```
src/
  data/classes.ts            # 8 class definitions
  design-system/             # Button, Panel, Status, Skeleton, EventLog, Progress
  i18n/                      # EN + DE dictionaries for all 8 classes
  labs/
    class-1/                 # Intro to IT Security (9 labs)
    class-2/                 # Cryptography (12 labs)
    class-3/                 # PKI, Certificates & Hashes (11 labs)
    class-4/                 # Password Security, MFA & Access (9 labs)
    class-5/                 # Malware & Social Engineering (9 labs)
    class-6/                 # Firewalls & Perimeter Security (11 labs)
    class-7/                 # Secure Communications (11 labs)
    class-8/                 # Jobs in IT Security (9 labs)
  styles/                    # tokens.css, global.css, interactive.css, hologram.css, ambient.css, depth.css
  state/progress.ts          # Cross-class progress via localStorage
```

Each lab class follows the same internal structure: `types.ts`, `state.ts` (reducer + localStorage), `data.ts` (synthetic datasets), `logic/` (pure TypeScript engines), `components/LabFrame.tsx`, `labs/` (one file per screen), `copy.tsx` (i18n hook), and a dedicated `styles/` folder.

---

## License

Educational use. Built for the bachelor's course IT Security Basics.
