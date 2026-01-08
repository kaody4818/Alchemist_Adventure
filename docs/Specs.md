# Technical Specifications (Specs.md)

## 1. Technology Stack
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS (Utility-first), Framer Motion (Animations)
- **State Management**: Zustand (Global Store)
- **AI Integration**: OpenAI API (GPT-4o) via Vercel AI SDK (generative-ui/rsc)
- **Icons/Assets**: **Emojis** (unicode) for all cards and resources.

## 2. Directory Structure
```
/
├── app/
│   ├── api/
│   │   ├── craft/route.ts      # AI Card Crafting Endpoint
│   │   └── resolve/route.ts    # AI Situation Resolution Endpoint
│   ├── components/             # React Components
│   │   ├── ui/                 # Generic UI (Button, Card, etc.)
│   │   ├── game/               # Game Specific (Hand, StatBar, SituationView)
│   ├── layout.tsx
│   └── page.tsx                # Main Game Entry
├── lib/
│   ├── store/
│   │   └── gameStore.ts        # Zustand Store (Player, Deck, GameState)
│   ├── types/
│   │   └── index.ts            # TypeScript Definitions
│   └── utils/
│       └── ai.ts               # AI Helper Functions
├── public/
└── docs/
    ├── PRD.md
    └── Specs.md
```

## 3. Data Models

### 3.1 Player State
```typescript
interface PlayerState {
  hp: number;
  maxHp: number;
  stats: {
    strength: number;    // 근력
    dexterity: number;   // 민첩
    intelligence: number;// 지능
    intuition: number;   // 직관
    charm: number;       // 매력
    luck: number;        // 행운
  };
  deck: Card[];
  hand: Card[];        // Fixed size: 5
  discardPile: Card[];
}
```

### 3.2 Card
```typescript
type CardType = 'element' | 'item' | 'action' | 'special';

interface Card {
  id: string;
  name: string;
  type: CardType;
  emoji: string;          // Visual representation
  description: string;
  effects?: {             // Optional: Pre-defined effects for basic cards
    statModifier?: Partial<PlayerState['stats']>;
    hpModifier?: number;
  };
  // Metadata for AI context
  keywords: string[];     
}
```
**Initial Cards Example:**
- Fire: 🔥
- Water: 💧
- Earth: 🪨
- Wind: 🌬️
- Philosopher's Stone: 💎

### 3.3 Situation
```typescript
interface Situation {
  id: string;
  description: string;   // "A heavy boulder blocks the path."
  emoji?: string;        // 🪨
  difficulty: number;    // 1-10
}
```

### 3.4 Resolution Result
```typescript
interface ResolutionResult {
  success: boolean;
  narrative: string;     // AI generated story of what happened
  statChanges: Partial<PlayerState['stats']>;
  hpChange: number;
  newCard?: Card;        // Optional reward
}
```

## 4. State Management (Zustand)

### `useGameStore`
- **SoT (Source of Truth)**: Holds `PlayerState`, `currentSituation`, `isProcessing` (for AI loading).
- **Actions**:
  - `playCard(cardId: string)`: 
    1. Triggers AI Resolution.
    2. Draws a new card immediately to fill hand to 5.
  - `updateStats(changes)`: Applies resolution results.
  - `craftCard(cardA, cardB)`: Removed from deck/hand, adds new AI generated card.

## 5. AI Service Layer

### 5.1 Situation Resolution (`/api/resolve`)
- **Input**: `Situation`, `Played Card`, `Current Stats`
- **Prompt**: 
  "You are a GM. The player faces [Situation] and uses [Card]. Their stats are [Stats]. Determine the outcome based on logic and creativity. Return JSON with success boolean, narrative description, numerical stat/hp changes."

### 5.2 Card Crafting (`/api/craft`)
- **Input**: `Card A`, `Card B`
- **Prompt**: 
  "Combine [Card A] and [Card B]. Create a new card concept. Return JSON with Name, Emoji, Description, Type."

## 6. UI/UX Guidelines
- **Visuals**: Large, centered emojis for Cards and Situations. Minimalist, clean text.
- **Feedback**: 
  - Stat changes should pop up (e.g., `+1 Strength`).
  - AI Text should stream if possible or appear with a typewriter effect.
- **Theme**: Dark mode, alchemical symbols, subtle glowing borders.
