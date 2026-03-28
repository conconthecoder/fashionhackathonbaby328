# FitVision — Concepts & Architecture

> "FitVision matches your aesthetic to your anatomy — so every recommendation fits your vibe and your body."

---

## Vision

FitVision is the first fashion platform that merges **aesthetic identity** with **body science**. Most fashion apps recommend clothes you'll never wear — either because they don't match your taste, or because they don't fit your body. FitVision solves both problems simultaneously.

Built for the intersection of personal style, data science, and AI — designed by someone who lives in this world.

---

## Core Concepts

### 1. Vibe Profile — The Aesthetic Layer

The system ingests a user's raw aesthetic signal:
- **Moodboard upload** — Pinterest screenshots, saved Instagram fits, editorial images
- **3 Vibe Words** — freeform anchors like "minimal", "elevated", "streetwear", "dark academia"

From this, the AI extracts:
- Color palette dominance
- Silhouette preferences (fitted vs. relaxed, oversized vs. tailored)
- Style archetypes (e.g., Old Money, Techwear, Parisian Casual)
- Texture & fabric themes (matte vs. sheen, structure vs. drape)

Output: a **Style DNA Card** — shareable, visual, pinnable.

---

### 2. Body Profile — The Science Layer

Input mirrors a professional model's comp card:
| Measurement | Why It Matters |
|---|---|
| Height | Determines cut length proportions |
| Waist | Slim-fit vs. relaxed cut selection |
| Suit size | US/EU jacket silhouette mapping |
| Collar | Dress shirt neck sizing |
| Inseam | Torso-to-leg ratio for trouser height |
| Shoe size | Standard fit reference |
| Hair & Eye color | Color theory for palette recommendations |

The Body Science Engine calculates:
- **Torso-to-leg ratio** — impacts jacket length, rise height
- **Shoulder-to-waist ratio** — determines structure needs
- **Brand size mapping** — a 38R at Zara ≠ 38R at SuitSupply
- **Color theory fit** — warm vs. cool undertones from hair/eye data

---

### 3. Smart Recommendations — The Merge

The Recommendation Engine takes:
```
VibeProfile + BodyProfile → Ranked product matches
```

Each recommendation includes:
- **Why it fits your vibe** (aesthetic reasoning)
- **Why it fits your body** (measurement reasoning)
- **Where to buy it** (real product links with verified availability)

Example output:
> "This Zara slim-fit blazer matches your 'elevated minimal' vibe. At 38R, it will hit your hip bone at your 6'1.5" frame — the structured shoulders balance your 30" waist perfectly."

---

### 4. Moodboard Generator — The Output

After analysis, the system generates a custom moodboard:
- Combines extracted aesthetic with product recommendations
- Outputs a shareable visual card (Canva × Pinterest × comp card)
- Downloadable, Instagram-ready

---

## Multi-Agent AI Pipeline

```
User Input
    │
    ▼
┌───────────────────────┐
│  Agent 1: Vibe        │  Claude Vision → moodboard analysis
│  Analyzer             │  Extract: palette, silhouette, archetypes
└──────────┬────────────┘
           │
           ▼
┌───────────────────────┐
│  Agent 2: Body        │  Measurements → proportion analysis
│  Science Engine       │  Brand size mapping, color theory
└──────────┬────────────┘
           │
           ▼
┌───────────────────────┐
│  Agent 3:             │  Merge vibe + body → ranked products
│  Recommendation       │  Explains WHY each item works
│  Engine               │
└──────────┬────────────┘
           │
           ▼
┌───────────────────────┐
│  Agent 4: Visual      │  Generate moodboard card
│  Generator            │  Shareable output creation
└───────────────────────┘
```

---

## Tech Stack

### Frontend
- **Next.js 14** (App Router, TypeScript)
- **Tailwind CSS** — black editorial fashion aesthetic
- **Framer Motion** — smooth transitions, reveal animations
- **Three.js** — 3D outfit viewer (Phase 2)

### AI Layer
- **Anthropic Claude API** — core intelligence (vibe analysis, body science, recommendations, chat)
- Claude's vision capabilities for moodboard image analysis
- Streaming responses for real-time chat UX

### Data Layer
- **Supabase** — user profiles, measurement history, saved outfits
- **Supabase Storage** — moodboard image uploads
- **Supabase Auth** — passwordless/OAuth login

### Infrastructure
- **Next.js API Routes** — serverless backend
- **Unkey** — API key management + rate limiting for public API
- **Vercel / Digital Ocean** — hosting
- **Nexla** — fashion data pipelines (brand catalogs, sizing charts)
- **Senso** — product accuracy verification (prices, sizing, availability)

### Dev Experience
- **Augment Code** — AI pair programming during hackathon
- **RailtownAI Railtracks** — multi-agent pipeline orchestration + observability

---

## File Architecture

```
fitvision/
├── CONCEPTS.md              ← This file
├── HISTORY.md               ← Changelog
├── src/
│   ├── app/
│   │   ├── page.tsx         ← Landing page
│   │   ├── layout.tsx       ← Root layout + fonts
│   │   ├── globals.css      ← Design system tokens
│   │   ├── onboarding/      ← Vibe + Body setup flow
│   │   ├── profile/         ← Style DNA dashboard
│   │   ├── recommendations/ ← Product recommendations
│   │   └── api/             ← AI pipeline endpoints
│   │       ├── analyze-vibe/
│   │       ├── analyze-body/
│   │       ├── recommendations/
│   │       └── chat/
│   ├── agents/              ← AI agent definitions
│   │   ├── vibeAnalyzer.ts
│   │   ├── bodyScience.ts
│   │   ├── recommendationEngine.ts
│   │   └── visualGenerator.ts
│   ├── components/          ← UI components
│   │   ├── ui/              ← Design system primitives
│   │   ├── MoodboardUpload.tsx
│   │   ├── VibeSelector.tsx
│   │   ├── BodyMeasurementsForm.tsx
│   │   ├── StyleDNACard.tsx
│   │   ├── RecommendationCard.tsx
│   │   └── AIStyleChat.tsx
│   ├── lib/
│   │   ├── claude.ts        ← Anthropic client
│   │   ├── supabase.ts      ← Supabase client
│   │   └── utils.ts         ← Shared utilities
│   └── types/
│       └── index.ts         ← All TypeScript interfaces
```

---

## Design System

### Color Palette
```
Background:  #000000  (pure black)
Surface:     #0a0a0a  (near black)
Surface-2:   #111111  (card backgrounds)
Border:      rgba(255,255,255,0.08)
Gold:        #C9A84C  (primary accent)
Gold-light:  #E8C97A  (hover states)
White:       #FFFFFF  (primary text)
Gray-400:    #888888  (secondary text)
Gray-600:    #444444  (muted text)
```

### Typography
- **Display**: Playfair Display (serif) — editorial headings
- **Body**: Inter (sans-serif) — clean readable text
- **Mono**: JetBrains Mono — measurements, data

### Design Principles
1. **Black-first** — everything lives on darkness, lit from above
2. **Gold as signal** — CTAs, active states, premium indicators
3. **Generous space** — fashion breathes, so does the layout
4. **Editorial grid** — 12-column, editorial magazine proportions
5. **Subtle motion** — reveal animations, no gratuitous transitions

---

## What You Need to Build This

### API Keys Required
```env
ANTHROPIC_API_KEY=           # Claude API (vision + text)
NEXT_PUBLIC_SUPABASE_URL=    # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY= # Supabase anon key
SUPABASE_SERVICE_ROLE_KEY=   # Server-side Supabase
UNKEY_ROOT_KEY=              # API key management
UNKEY_API_ID=                # Your Unkey API namespace
```

### Services to Sign Up For
| Service | Purpose | Tier |
|---|---|---|
| Anthropic | Core AI (Claude) | Pay-per-use |
| Supabase | Database + Auth + Storage | Free tier |
| Vercel | Frontend hosting | Free tier |
| Unkey | API key management | Free tier |
| Digital Ocean | Backend hosting | $5/mo droplet |

### Optional Integrations
| Service | Purpose |
|---|---|
| Nexla | Fashion data pipelines |
| Senso | Product accuracy verification |
| RailtownAI | Agent pipeline orchestration |

---

## Differentiators

| FitVision | Other Fashion Apps |
|---|---|
| Vibe + Body combined | Vibe only OR body only |
| Explains WHY it works | Just shows products |
| Real fit reasoning | Generic size charts |
| Body science (proportions) | Just measurements |
| Color theory from features | No personalization |
| Open API platform | Closed consumer app |
