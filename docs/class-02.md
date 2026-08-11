# Class 02 , Cryptography

Interactive lab for the bachelor course *IT Security Basics*, built in the same
pedagogy as Class 01: the student **tries**, **observes**, **thinks**, then we
**explain** (TRY → OBSERVE → THINK → EXPLAIN). The guiding question is:

> **Can you protect a message?**

Each of the 12 consecutive labs answers one question; the answer becomes the
problem of the next lab (see the "chain" on `MissionControl`). Every toy
algorithm is explicitly labeled *Educational only* and never confused with
real security.

## The 12 labs

| # | Lab | Question it answers | Real crypto used |
|---|-----|--------------------|------------------|
| 1 | Mission briefing | What problem does this class solve? | , |
| 2 | Classical ciphers | Can a cipher hide a message? | Caesar, substitution, transposition |
| 3 | Break the cipher | Why is a tiny keyspace worthless? | brute force + Kerckhoffs |
| 4 | Symmetric encryption | Where does real strength come from? | AES-GCM-256 |
| 5 | Key exchange problem | How does a shared key arrive safely? | MITM demo |
| 6 | Asymmetric keys | How do two keys fix distribution? | toy RSA, Diffie–Hellman |
| 7 | Hybrid encryption | How does TLS combine both worlds? | RSA-OAEP + AES-GCM |
| 8 | Hashing | How do you prove nothing changed? | SHA-256 (+ file hashing) |
| 9 | Collisions | Why do small digests break? | 8-bit toy hash + collision search |
| 10 | MACs & signatures | Integrity or authenticity? | HMAC-SHA-256, ECDSA P-256 |
| 11 | Real incident | Can you audit a broken design? | , |
| 12 | Debrief | How does it all map together? | , |

Lab 4 (`SymmetricLab`), Lab 11 (`ChallengeLab`) and the debrief feed concrete
milestones into a small scoring system (`awardScore` in `state.ts`, max 100).

## Code layout

```
src/labs/class-2/
  types.ts        MilestoneId, TOTAL_LABS, Lab2State, Lab2Action
  data.ts         lab metadata, decision scenarios, incident findings
  state.ts        reducer + localStorage persistence + score
  copy.tsx        lab copy draft wiring (kicker/guidance/…)
  index.tsx       route + progress machine (12 consecutive, progressive unlock)
  components/     LabFrame, CryptoValue, Expand
  labs/           12 lab components
  styles.css      imports styles/ (chrome, bits, flows, quiz, result, …)
  crypto/
    classical.ts  pure functions: Caesar, substitution, transposition
    toy.ts        toy RSA, toy Diffie–Hellman, 8-bit FNV hash, collision finder
    web.ts        Web Crypto wrappers (AES-GCM, SHA-256, HMAC, ECDSA, RSA-OAEP)
    *.test.ts     66 vitest cases (see Testing)
```

Reused from the shell: `design-system` primitives (`Panel`, `Button`, `Status`,
`Tag`, `ProgressIndicator`, `EventLog`), the i18n system, and `body.lab-focus`
// focus-mode chrome hide.

## Cryptographic ingredients

- **Real crypto** uses only the browser-native [Web Crypto API](
  https://developer.mozilla.org/docs/Web/API/Web_Crypto_API): AES-GCM-256
  (96-bit random IV), SHA-256, HMAC-SHA-256, ECDSA P-256 (JWK) and RSA-OAEP
  2048. Random values always via `crypto.getRandomValues` , never `Math.random`.
- **Toy crypto** (explicitly labeled *Educational only*): Caesar/substitution/
  transposition, toy RSA (`p=5, q=11, e=3`), toy DH (`p=23, g=5`), an 8-bit FNV
  hash, and a suffix-space collision finder (`findToyCollision`).

## i18n

Twin dictionaries `src/i18n/c2-en.ts` / `c2-de.ts` (367 keys each) typed as
`Dict`, swapped by the app's existing language switch. `Dict` forbids arrays, so
numbered lists are object-keyed (`'0'`, `'1'`, …). Because the components only
address keys that exist on `Dict`, a missing translation fails the type check
instead of rendering a raw key.

## Progress machine

12 labs, strictly consecutive. `step` = current lab, `unlocked` = highest
reachable lab, `completed: number[]` dedupes, `milestones: MilestoneId[]`
collects named checkpoints. Completing lab N unlocks N+1; completing lab 12 sets
`complete`. All persisted under `itsb-lab2` in `localStorage`; `RESET` clears it.

## Testing

```bash
npm test        # vitest run , 66 cases across 4 files
```

- `classical.test.ts` , Caesar shift/brute force/keyspace, substitution and
  transposition round-trips, grid visuals.
- `toy.test.ts` , gcd/modInverse/modPow, toy RSA keygen + round-trip, DH shared
  secret, deterministic 8-bit hash + guaranteed collisions.
- `web.test.ts` , real SHA-256 test vector, AES-GCM round-trip, tamper/wrong-key
  rejection, HMAC verify, ECDSA sign/verify + non-forgeability, RSA-OAEP hybrid
  round-trip and wrapped-key size (256 bytes ⇒ not the raw key).
- `state.test.ts` , initial state, GOTO gating (locked labs), progressive
  unlock, milestone dedupe, scoring, RESET.

## Related

- `../README.md` , project overview and Class 01.
- `../style-guide.md` , every token and recurring verb used by the new styles.