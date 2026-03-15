# Technical Spec: "28 Days of Amazing People" — Black History Month App

> Use this document to build a sibling app without needing to explore the original repo.

---

## 1. Framework + Versions

| Package | Version |
|---------|---------|
| `next` | `^14.2.0` |
| `react` | `^18.2.0` |
| `react-dom` | `^18.2.0` |
| `tone` | `^14.7.77` |

- **Language:** JavaScript (`.js` / `.jsx`) — no TypeScript, no `tsconfig.json`
- **No lockfile** present (no `package-lock.json` or `yarn.lock`)

---

## 2. Router Type

**App Router** (`app/` directory). No `pages/` directory exists.

---

## 3. Folder Structure — Every File

```
Blackhistory/
├── .gitignore
├── package.json
├── next.config.js              # Minimal — just reactStrictMode: true
├── DEPLOY-INSTRUCTIONS.md      # Legacy Vite deploy guide (outdated — app is now Next.js)
├── black-history-book.jsx      # THE ENTIRE APP (~965 lines, single monolithic component file)
├── app/
│   ├── layout.js               # Root layout — sets <html>, <body style={{margin:0}}>; exports metadata
│   ├── page.js                 # Home page — dynamically imports BlackHistoryBook with ssr:false
│   └── api/
│       └── speak/
│           └── route.js        # POST endpoint — proxies text to ElevenLabs TTS API, returns audio/mpeg
└── node_modules/
```

### File Responsibilities

| File | Purpose |
|------|---------|
| `next.config.js` | `reactStrictMode: true`, nothing else |
| `app/layout.js` | Root layout. Sets metadata title/description. Renders `<html><body>` with `margin:0, padding:0` |
| `app/page.js` | `'use client'`. Uses `next/dynamic` to lazy-import `../black-history-book.jsx` with `ssr: false` |
| `app/api/speak/route.js` | Server-side Route Handler. POST accepts `{text}`, calls ElevenLabs TTS (voice ID: `EXAVITQu4vr4xnSDxMaL` "Rachel"), returns audio buffer. Requires `ELEVENLABS_API_KEY` env var |
| `black-history-book.jsx` | **The entire UI** — all 28 person cards, all components, all styles, all logic, all animations |

---

## 4. Card Data Shape

Each of the 28 people follows this exact structure:

```js
{
  day: Number,              // 1-28
  name: String,             // "Harriet Tubman"
  years: String,            // "c.1822–1913"
  emoji: String,            // "🌟" (single emoji used as avatar)
  color: String,            // "#E8A838" (hex — accent color)
  bg: String,               // "#FFF3D6" (hex — background color)
  category: String,         // "Hero" | "Leader" | "Scientist" | "Artist"
  vocab: {
    word: String,           // "Freedom"
    definition: String,     // Kid-friendly definition
  },
  story: [                  // Exactly 4 panels
    {
      scene: String,        // Emoji sequence: "🏠⛓️😢"
      text: String,         // Narrative paragraph
    },
    // ... 3 more
  ],
  feeling: String,          // Empathy question
  wouldYou: String,         // "What would you do?" prompt
  quiz: {
    question: String,       // "How many trips did Harriet make?"
    answer: String,         // "13"
    reveal: String,         // "That's right — THIRTEEN brave trips! 🌟"
  },
}
```

**Category color mapping:**

```js
const catColors = {
  Hero: "#E8A838",
  Leader: "#5B8C5A",
  Scientist: "#8B5DAF",
  Artist: "#D4625B"
};
```

---

## 5. How Cards Are Rendered + Navigated

### Grid View (main screen)

```jsx
// 4-column grid of DayCard buttons
<div style={{ maxWidth: 400, margin: "0 auto", display: "grid",
              gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
  {people.map((p, i) => (
    <DayCard key={p.day} person={p} collected={collected.has(p.day)}
             onTap={() => setOpenDay(p.day)} delay={i * 0.025} />
  ))}
</div>
```

### Navigation Flow

```
WelcomeScreen → Main Grid → StoryView (modal overlay) → Certificate
```

### State Management

All state lives in the `BlackHistoryBook` root component — no context, no Redux, no external state:

```js
const [screen, setScreen] = useState("welcome");       // "welcome" | "main" | "certificate"
const [collected, setCollected] = useState(new Set());  // Set of day numbers (1-28)
const [openDay, setOpenDay] = useState(null);           // null or day number (1-28)
```

### StoryView — 8-Step Modal

| Step | Label | Content |
|------|-------|---------|
| 0-3 | "Story" | Story panels (emoji scene + narrative text) |
| 4 | "How Did They Feel?" | `person.feeling` |
| 5 | "What Would You Do?" | `person.wouldYou` |
| 6 | "New Word!" | `person.vocab.word` + definition + "Hear It Again" button |
| 7 | "Quiz Time!" | Question → tap-to-reveal answer → sticker collection + confetti |

Navigation: `← Back` / `Next →` buttons + dot indicators. Content auto-reads via TTS on each step change.

---

## 6. Animation/Transition Method

**All CSS keyframes — no animation library.** Animations are defined in `<style>` tags injected inline inside JSX per screen:

```css
@keyframes pop-in {
  from { opacity: 0; transform: scale(0.5) translateY(20px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes fade-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes modal-pop {
  from { opacity: 0; transform: scale(0.7) translateY(30px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes confetti-fall {
  0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(95vh) rotate(720deg); opacity: 0; }
}
@keyframes sparkle-fly {
  0%   { opacity: 1; transform: translate(-50%,-50%) rotate(var(--angle)) translateX(0); }
  100% { opacity: 0; transform: translate(-50%,-50%) rotate(var(--angle)) translateX(var(--dist)); }
}
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 4px 16px rgba(0,0,0,0.15); transform: scale(1); }
  50%      { box-shadow: 0 6px 24px rgba(0,0,0,0.25); transform: scale(1.03); }
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

### Animation Usage

- **DayCard grid entrance:** `pop-in` with staggered delays (`delay={i * 0.025}`)
- **StoryView open:** `modal-pop` on the modal container, `fade-in` on the backdrop
- **Step transitions:** `fade-up` via React `key={step}` remounting
- **Confetti:** 50 `<div>` particles, randomized size/color/position, `confetti-fall` with random duration (1.2–2.7s)
- **Sparkles:** 8 particles radiating from center via CSS custom properties (`--angle`, `--dist`)
- **CTA buttons:** `pulse-glow` infinite loop
- **Progress bar (completed):** `shimmer` on rainbow gradient
- **Button press:** `button:active { transform: scale(1.08) !important; }`

**No card flip animation exists.** There is no flip — cards open a modal overlay.

---

## 7. How Fonts Are Loaded

**Google Fonts via CSS `@import` inside `<style>` tags:**

```css
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&display=swap');
```

- **Single font:** `Baloo 2` (cursive/rounded), weights 400–800
- Applied inline everywhere: `fontFamily: "'Baloo 2',cursive"`
- The `@import` is duplicated in 3 places (once per screen state: welcome, main, certificate)
- **No `next/font` usage** — fonts are loaded client-side via Google's CDN

---

## 8. CSS Approach

**100% inline styles via React `style={{}}` objects.** No CSS files exist anywhere.

- No Tailwind
- No CSS modules
- No global CSS file
- No `app/globals.css`
- Keyframe animations live in `<style>` tags rendered inline inside JSX
- Global resets (`* { box-sizing: border-box }`) are in those `<style>` tags
- Custom scrollbar styling via `::-webkit-scrollbar` in `<style>` tags

---

## 9. Existing Print Styles

**None.** Zero print styles or `@media print` rules anywhere in the codebase.

---

## 10. Layout/Shared Components

**No shared layout components.** The `app/layout.js` is minimal:

```jsx
export const metadata = {
  title: '28 Days of Amazing People - Black History Month 2026',
  description: 'An interactive educational experience celebrating Black History Month...',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  )
}
```

### All Components (in `black-history-book.jsx`)

| Component | Type | Purpose |
|-----------|------|---------|
| `BlackHistoryBook` | Root (default export) | State machine for screen routing, renders grid |
| `WelcomeScreen` | Screen | Landing page with app description + "Let's Go!" CTA |
| `Certificate` | Screen | Completion certificate shown when all 28 stickers collected |
| `DayCard` | Card | Individual person card button in the 4-column grid |
| `StoryView` | Modal | Full-screen overlay with 8-step story/quiz flow |
| `StickerBar` | UI | Progress bar showing stickers collected (n/28) + certificate button |
| `Confetti` | Effect | 50 falling confetti particles (7-color palette) |
| `Sparkles` | Effect | 8 radial sparkle particles on card tap |

### Non-Component Modules (also in `black-history-book.jsx`)

| Module | Purpose |
|--------|---------|
| `sounds` object | `pop()`, `chime()`, `celebrate()`, `complete()` — Tone.js synthesizers |
| `initAudio()` | Lazy-loads Tone.js on first user interaction |
| `speak(text)` | ElevenLabs TTS via `/api/speak` with browser `SpeechSynthesis` fallback |
| `stopSpeaking()` | Cancels any active TTS playback |
| `people[]` | Array of 28 person data objects (the content database) |

---

## 11. package.json (Complete)

```json
{
  "name": "black-history-book",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "tone": "^14.7.77"
  }
}
```

**No devDependencies.** No ESLint config. No Prettier. No testing framework.

---

## 12. Vercel Config

**No `vercel.json` exists.** Relies on Vercel's auto-detection of Next.js. The `.gitignore` includes `.vercel`.

**Required environment variable:** `ELEVENLABS_API_KEY` (for the TTS API route at `/api/speak`).

---

## Key Architectural Notes for Sibling App Development

1. **Monolithic single-file architecture** — the entire app (~965 lines) lives in `black-history-book.jsx`. All UI, data, styles, animations, and audio logic in one file.
2. **Zero external CSS** — everything is inline `style={{}}` objects. To add print styles or media queries, you need `<style>` tags or a new CSS file.
3. **Client-only rendering** — the main component is loaded with `ssr: false` via `next/dynamic`. The app requires browser APIs (Audio, SpeechSynthesis, Tone.js).
4. **No persistent state** — collected stickers stored in React state only. Refreshing resets progress. No `localStorage`, no database.
5. **Color system** — 4 categories with fixed hex colors. Each person has a unique `color` + `bg` pair. Global background is a warm cream gradient (`#FFF8ED`).
6. **Mobile-first design** — max-width 400px grid, touch-friendly large buttons, `-webkit-tap-highlight-color: transparent`, haptic-like scale on press.
7. **TTS architecture** — two-tier: ElevenLabs API (server-proxied via Next.js Route Handler, requires API key) with automatic fallback to browser `SpeechSynthesis`. Audio auto-plays on step change and stops when navigating away.
8. **Sound effects** — Tone.js synthesizers generate sounds procedurally (no audio files). Lazy-loaded on first user interaction to comply with browser autoplay policies.
9. **No public/ directory** — no static assets, images, or fonts served locally. All visual content is emoji-based. Font loaded from Google CDN.
10. **No testing, no linting, no CI** — the project has zero dev tooling configured.
