# IT Security Basics Playground — Style Guide

Every lab, screen, and component MUST follow this document.
Do not invent new values. Reference these tokens instead of hard-coding values.

Read this before writing CSS, JSX, or lab content.

---

## Product

An interactive security laboratory for bachelor's informatics students.
Playful in spirit, serious in execution.

One shell, one fictional company (`NovaTech`), eight future classes.

The visual language: **Apple product page + security research console + modern technical laboratory.**
Minimal, precise, calm, dimensional. Quietly high-tech. Not flat, not loud.

---

## Color

One muted near-black navy base. One restrained warm amber accent. Everything
else is derived from these two by opacity/value.

All tokens are defined in `src/styles/tokens.css`. Never hard-code colors in components.

| Token | Value | Purpose |
| --- | --- | --- |
| `--color-base` | `#0C1117` | Page background. Near-black navy. |
| `--color-base-deep` | `#080C11` | Deep zones (focus mode, recessed areas). |
| `--color-surface` | `#121A23` | Panels, cards, bars. |
| `--color-surface-2` | `#16202B` | Nested / hover surface. |
| `--color-surface-elevated` | `#1B2633` | Elevated surfaces, hover. |
| `--color-border` | `rgba(237, 243, 249, 0.10)` | Default hairline border. |
| `--color-border-strong` | `rgba(237, 243, 249, 0.18)` | Hover / active borders. |
| `--color-text` | `#EDF3F8` | Primary text. |
| `--color-text-muted` | `rgba(237, 243, 249, 0.64)` | Secondary text. |
| `--color-text-faint` | `rgba(237, 243, 249, 0.38)` | Tertiary / placeholders. |
| `--color-accent` | `#D6A05C` | The single accent. Warm, muted amber. |
| `--color-accent-bright` | `#E0B880` | Accent for small text / key numbers on dark. |
| `--color-accent-ink` | `#0C1117` | Text on accent background. |
| `--color-accent-soft` | `rgba(214, 160, 92, 0.14)` | Accent fill (selected, active). |
| `--color-accent-border` | `rgba(214, 160, 92, 0.35)` | Accent borders. |
| `--color-accent-glow` | `rgba(214, 160, 92, 0.25)` | Subtle emphasis glow (primary action, current stage). |
| `--glass-bg` | `rgba(18, 26, 35, 0.55)` | Translucent glass surface. |
| `--glass-border` | `rgba(237, 243, 249, 0.12)` | Glass hairline. |

Semantic status uses opacity/value of existing colors — **no rainbow palette**:

| State | How it is expressed |
| --- | --- |
| Alert / blocked in the simulation | Accent text + accent icon (never raw red). |
| Inhibited / failed | Text-med / text-faint + line-through where meaningful. |
| Neutral | Base text. |
| Success / complete | Accent check + accent pulse (brief). |

Never introduce green, red, blue, purple etc. as decorative UI colors.

### Glass / holographic material

Glass comes from: translucent surface + low-opacity border + very light backdrop
blur + a subtle top hairline highlight. Only the accent→transparent gradient is
allowed; it is used exclusively for current-stage / holographic emphasis.

```css
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(14px) saturate(1.1);
  border: 1px solid var(--glass-border);
}
```

No bright gradients, no giant glowing blobs, no rainbow.

---

## Typography

System font stack. No external web font at runtime.

```css
--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-mono: ui-monospace, "SF Mono", SFMono-Regular, "Menlo", Menlo, monospace;
```

Five text sizes maximum (plus one mono micro size for logs). Hierarchy comes from
weight, case, tracking, opacity and layout — not from inventing sizes.

| Token | Size / Weight | Track | Use |
| --- | --- | --- | --- |
| `--text-hero` | 40px / 600 | -0.02em | Landing hero, lab intro. |
| `--text-section` | 20px / 600 | -0.01em | Section titles. |
| `--text-body` | 15px / 400 | default | Body copy. |
| `--text-label` | 12px / 600 | 0.08em / uppercase | Labels, overlines, step names. |
| `--text-button` | 14px / 600 | -0.01em | Buttons (except icon buttons). |
| `--text-mono` | 13px / 400 | mono | Terminal, event log, data values. |

Line height: body 1.55, section 1.3, hero 1.1.

---

## Buttons

One radius everywhere: **10px** (`--radius`).

| State | Height | Fill | Text | Border |
| --- | --- | --- | --- | --- |
| Primary | 44px | `--color-accent` | `--color-accent-ink` | none |
| Primary hover | 44px | `--color-accent-bright` | same | none |
| Secondary | 44px | transparent | `--color-text` | `--color-border-strong` |
| Secondary hover | 44px | `--color-surface-2` | `--color-text` | same |
| Ghost | 44px | transparent | `--color-text-muted` | none |
| Disabled | 44px | `--color-surface-2` | `--color-text-faint` | `--color-border` |
| Loading | 44px | primary/secondary + spinner replaces label | — | — |
| Success (transient) | 44px | primary | ink | accent-glow pulse 0.6s |

Small (`--control-h-sm`) and icon buttons (40px square) exist only for compact
toolbar cases. Focus ring: 2px `--color-accent-border` offset 2px.

Avoid pills. No radius values other than `--radius`.

---

## Spacing

Base unit `4px`. Only these multiples may be used: `4 8 12 16 24 32 48 64 96`.

| Token | Value |
| --- | --- |
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 24px |
| `--space-6` | 32px |
| `--space-7` | 48px |
| `--space-8` | 64px |
| `--space-9` | 96px |

---

## Radius

`--radius: 10px` is the ONLY radius value in the product.

---

## Icons

Library: **Lucide** (`lucide-react`). Used exclusively.

- Default size `18`, stroke width `1.5`.
- Icon inside a 32px circle/status: size 16.
- No emojis, no Unicode symbols, no decorative glyphs as UI.
- Icons communicate meaning (state, action, location) or nothing.

---

## Recurring actions

One verb per action. Consistency across all labs.

| Gesture | Single verb |
| --- | --- |
| Enter a lab | `Start` |
| Go to the next step | `Continue` |
| Examine an object | `Inspect` |
| Pick one of several options | `Choose` |
| Execute the primary simulation action | `Run Attack` |
| Return or retry a step | `Back` |
| Restart current simulation | `Reset` |
| Send something | `Send` |
| Confirm a form/quiz | `Submit` |

---

## Motion

Motion exists only to communicate causality, state, progress, loading, focus, or
completion. No decorative or looping animation.

| Case | Behavior |
| --- | --- |
| Step transition | 0.32s fade + 8px slide, `cubic-bezier(0.2, 0, 0, 1)` |
| Attack propagation | Nodes light up in order along the diagram (a→v→c→impact) |
| Completion milestone | 0.6s accent pulse + check-in transition |
| Skeleton load | 1.2s translucent pulse (infinite, but subtle) |
| Reduced motion | `prefers-reduced-motion` disables transitions & pulses |

---

## Components

Reusable primitives (see `src/design-system/`):

- `Button` — the only button loader in the app.
- `Panel` — honest containers. Panel cards are approachable but sparse; most
  content sits directly on the surface.
- `ProgressIndicator` — visible step location, subtle.
- `StatusDot` / `Tag` — state expressed with accent + icon, not color alone.
- `Skeleton` — matching layout placeholders.
- `EmptyState` / `ErrorState` — guidance instead of silence.
- `EventLog` — mono terminal-style log used selectively (telemetry, events).
- `SystemMap` — the interactive NovaTech diagram.
- `KillChain` — stage visualization (accent = current, subdued = done, muted = later).

Rule: reuse a primitive where the copy/structure matches exactly; otherwise a
focused local component is better than a forced abstraction.

---

## Global UX rules

- **One question per screen.** Everything visible answers that one question.
- **One dominant visual subject per screen.** One title, one simulation, one key
  number — the rest recedes.
- **Progressive disclosure.** A step only becomes visible when relevant.
- **Every section supports explicit states:** `loading`, `empty`, `error`,
  `success`, `disabled`. Never change silently.
- **Feedback within ~1s** for anything slow (skeletons over blank screens).

---

## Data & copy rules

- Realistic simulation values are labelled `Simulation cost` / `Simulation score`.
- No fake world statistics (no "73% of ...").
- All entities fictional: `NovaTech`, `novatech.example`, employees Alice/Bob/Carol.
- Simple English; international students. Define terms when first used.
- Microcopy concise; no exclamation decorations, no "congratulations".

---

## Truncation

| Context | Rule |
| --- | --- |
| Asset / control name | Ellipsis after 24 characters |
| Log line (compact view) | Ellipsis after 80 characters |
| Any task-critical content | Never truncated |

Full content always available on inspection.

---

## Accessibility

- Semantic HTML; one `h1` per screen.
- Keyboard operable; 2px visible focus ring on every interactive element.
- `aria-current`, `aria-label` on icon-only controls.
- Contrast ≥ 4.5:1 for text; never color-only.
- `prefers-reduced-motion`: reduce all motion.
- The accent is reinforced with shape + icon (dot, fill, icon) so meaning is never color-dependent.