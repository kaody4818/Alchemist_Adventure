export type CardType = 'element' | 'item' | 'action' | 'special';

export interface PlayerStats {
  strength: number;    // 근력
  dexterity: number;   // 민첩
  intelligence: number;// 지능
  intuition: number;   // 직관
  charm: number;       // 매력
  luck: number;        // 행운
}

export interface Card {
  id: string;
  name: string;
  type: CardType;
  emoji: string;          // Visual representation
  description: string;
  effects?: {             // Optional: Pre-defined effects for basic cards
    statModifier?: Partial<PlayerStats>;
    hpModifier?: number;
  };
  keywords: string[];     // Metadata for AI context
}

export interface Situation {
  id: string;
  description: string;
  emoji?: string;
  difficulty: number;    // 1-10
}

export interface ResolutionResult {
  success: boolean;
  narrative: string;     // AI generated story of what happened
  statChanges?: Partial<PlayerStats>;
  hpChange?: number;
  newCard?: Card;        // Optional reward
  fateResult?: 'miracle' | 'clean' | 'struggle' | 'graceful' | 'lucky' | 'disaster';
  breakdown?: {
    roll: number;
    primaryStat: { name: string; value: number };
    secondaryStat?: { name: string; value: number };
    bonus: number;
    difficulty: number;
    skillScore: number;
  };
  xpGained?: Partial<PlayerStats>;
}

export interface GameState {
  player: {
    hp: number;
    maxHp: number;
    stats: PlayerStats;
    xp: { [key: string]: number }; // Accumulate XP per stat
    deck: Card[];
    hand: Card[];
    discardPile: Card[];
  };
  currentSituation: Situation | null;

  lastResolution: ResolutionResult | null;
  isProcessing: boolean; // AI loading state

  // Crafting State
  isCrafting: boolean;
  selectedForCrafting: Card[];

  // Dice Roll State
  isRolling: boolean;
  pendingCard: Card | null;

  // Game Progress State
  gameStatus: 'playing' | 'won' | 'lost';
  turnCount: number;

  narrativeHistory: string[];
  worldState: {
    location: string;
    timeOfDay: string;
    activeQuest: string;
    inventory: string[];
  };
  endingData?: { title: string; epilogue: string; score: number };
  discoveredCards: Card[];

  tutorial: {
    hasSeenIntro: boolean;
    hasSeenSituation: boolean;
    hasSeenHand: boolean;
    hasSeenCrafting: boolean;
    hasSeenStats: boolean;
  };

  // Settings
  language: 'en' | 'ko';
}

export interface GameActions {
  setProcessing: (isProcessing: boolean) => void;
  setSituation: (situation: Situation) => void;
  updatePlayerStats: (stats: Partial<PlayerStats>, hpChange?: number) => void;
  drawCard: () => void;
  playCard: (cardId: string) => void;
  addCardToDeck: (card: Card) => void;
  initializeGame: () => void;
  craftCard: (cardA: Card, cardB: Card) => Promise<Card | undefined>;

  submitRoll: (rollValue: number) => Promise<void>;
  cancelRoll: () => void; // In case user cancels playing the card

  // Crafting Actions
  toggleCrafting: () => void;
  selectCardForCrafting: (card: Card) => void;

  resetCraftingSelection: () => void;

  resetGame: () => void;
  generateEnding: () => Promise<void>;
  nextSituation: () => Promise<void>;
  setLanguage: (lang: 'en' | 'ko') => void;
  resetCollection: () => void;
  markTutorialAsSeen: (key: 'hasSeenIntro' | 'hasSeenSituation' | 'hasSeenHand' | 'hasSeenCrafting' | 'hasSeenStats') => void;
  resetTutorial: () => void;
}
