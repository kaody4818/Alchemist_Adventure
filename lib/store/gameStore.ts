import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Card, GameState, PlayerStats, Situation, GameActions } from '@/lib/types';



// Initial Data
// Helper for random stats (1-10)
const generateRandomStats = (): PlayerStats => ({
    strength: Math.floor(Math.random() * 10) + 1,
    dexterity: Math.floor(Math.random() * 10) + 1,
    intelligence: Math.floor(Math.random() * 10) + 1,
    intuition: Math.floor(Math.random() * 10) + 1,
    charm: Math.floor(Math.random() * 10) + 1,
    luck: Math.floor(Math.random() * 10) + 1,
});

// Initial Cards
const INITIAL_CARDS_EN: Card[] = [
    { id: 'fire', name: 'Fire', type: 'element', emoji: '🔥', description: 'Basic Fire Element', keywords: ['fire', 'heat', 'burn'] },
    { id: 'water', name: 'Water', type: 'element', emoji: '💧', description: 'Basic Water Element', keywords: ['water', 'cold', 'wet'] },
    { id: 'earth', name: 'Earth', type: 'element', emoji: '🪨', description: 'Basic Earth Element', keywords: ['earth', 'solid', 'defend'] },
    { id: 'wind', name: 'Wind', type: 'element', emoji: '🌬️', description: 'Basic Wind Element', keywords: ['wind', 'air', 'fast'] },
    { id: 'metal', name: 'Metal', type: 'element', emoji: '⚔️', description: 'Basic Metal Element', keywords: ['metal', 'steel', 'strong'] },
];

const INITIAL_CARDS_KO: Card[] = [
    { id: 'fire', name: '불', type: 'element', emoji: '🔥', description: '기본적인 불 원소', keywords: ['fire', 'heat', 'burn'] },
    { id: 'water', name: '물', type: 'element', emoji: '💧', description: '기본적인 물 원소', keywords: ['water', 'cold', 'wet'] },
    { id: 'earth', name: '대지', type: 'element', emoji: '🪨', description: '기본적인 땅 원소', keywords: ['earth', 'solid', 'defend'] },
    { id: 'wind', name: '바람', type: 'element', emoji: '🌬️', description: '기본적인 바람 원소', keywords: ['wind', 'air', 'fast'] },
    { id: 'metal', name: '금속', type: 'element', emoji: '⚔️', description: '기본적인 금속 원소', keywords: ['metal', 'steel', 'strong'] },
];







export const useGameStore = create<GameState & GameActions>()(
    persist(
        (set, get) => ({
            player: {
                hp: 100,
                maxHp: 100,
                stats: generateRandomStats(),
                xp: { strength: 0, dexterity: 0, intelligence: 0, intuition: 0, charm: 0, luck: 0 },
                deck: [], // Will initialize in initializeGame
                hand: [],
                discardPile: [],
            },
            currentSituation: null,
            lastResolution: null,
            isProcessing: false,

            // Crafting State
            isCrafting: false,
            selectedForCrafting: [],

            // Roll State
            isRolling: false,
            pendingCard: null,

            // Game Progress State
            gameStatus: 'playing',
            turnCount: 0,
            narrativeHistory: [],
            worldState: {
                location: 'Unknown',
                timeOfDay: 'Day',
                activeQuest: 'Survive',
                inventory: []
            },
            endingData: undefined,
            discoveredCards: [],

            tutorial: {
                hasSeenIntro: false,
                hasSeenSituation: false,
                hasSeenHand: false,
                hasSeenCrafting: false,
                hasSeenStats: false,
            },

            language: 'ko',

            markTutorialAsSeen: (key) => set(state => ({
                tutorial: { ...state.tutorial, [key]: true }
            })),

            resetTutorial: () => set({
                tutorial: {
                    hasSeenIntro: false,
                    hasSeenSituation: false,
                    hasSeenHand: false,
                    hasSeenCrafting: false,
                    hasSeenStats: false,
                }
            }),


            setProcessing: (isProcessing) => set({ isProcessing }),

            setSituation: (situation) => set({ currentSituation: situation, lastResolution: null, isProcessing: false }),

            updatePlayerStats: (statChanges, hpChange = 0) => set((state) => {
                const newStats = { ...state.player.stats };
                (Object.keys(statChanges) as Array<keyof PlayerStats>).forEach((key) => {
                    if (statChanges[key]) {
                        newStats[key] = (newStats[key] || 0) + (statChanges[key] || 0);
                    }
                });

                const newHp = Math.max(0, Math.min(state.player.maxHp, state.player.hp + hpChange));

                // Check Loss Condition
                let newStatus = state.gameStatus;
                if (newHp <= 0) {
                    newStatus = 'lost';
                }

                return {
                    gameStatus: newStatus,
                    currentSituation: newStatus === 'lost' ? null : state.currentSituation, // Clear situation on loss
                    player: {
                        ...state.player,
                        stats: newStats,
                        hp: newHp,
                    }
                };
            }),

            drawCard: () => set((state) => {
                // Draw 1 card from deck. If deck empty, shuffle discard into deck.
                let deck = [...state.player.deck];
                let discard = [...state.player.discardPile];

                if (deck.length === 0) {
                    if (discard.length === 0) return {}; // No cards left
                    deck = [...discard].sort(() => Math.random() - 0.5); // Simple shuffle
                    discard = [];
                }

                const drawnCard = deck.pop();
                if (!drawnCard) return {};

                return {
                    player: {
                        ...state.player,
                        deck,
                        discardPile: discard,
                        hand: [...state.player.hand, drawnCard],
                    }
                };
            }),

            playCard: async (cardId) => {
                const state = get();
                const { currentSituation, player } = state;
                if (!currentSituation || state.isProcessing || state.isRolling) return;

                // 1. Find Card
                const handIndex = player.hand.findIndex(c => c.id === cardId);
                if (handIndex === -1) return;

                const cardToPlay = player.hand[handIndex];

                // Move from Hand to Pending
                const newHand = [...player.hand];
                newHand.splice(handIndex, 1);

                set({
                    player: {
                        ...player,
                        hand: newHand,
                    },
                    pendingCard: cardToPlay,
                    isRolling: true, // Trigger UI
                });
            },

            cancelRoll: () => set(state => {
                if (!state.pendingCard) return {};
                // Return card to hand
                return {
                    isRolling: false,
                    pendingCard: null,
                    player: {
                        ...state.player,
                        hand: [...state.player.hand, state.pendingCard]
                    }
                };
            }),

            submitRoll: async (rollValue) => {
                const state = get();
                const { currentSituation, player, pendingCard } = state;
                if (!currentSituation || !pendingCard) return;

                set({ isRolling: false, isProcessing: true });

                // Move pending to discard NOW that it's committed
                set(s => ({
                    pendingCard: null,
                    player: {
                        ...s.player,
                        discardPile: [...s.player.discardPile, pendingCard]
                    }
                }));

                // Draw replacement immediately (Rule: Always 5 cards)
                get().drawCard();

                try {
                    // Call AI Resolution with Roll
                    const response = await fetch('/api/resolve', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            situation: currentSituation,
                            card: pendingCard,
                            playerStats: player.stats,
                            rollValue, // Send the roll
                            language: get().language
                        })
                    });

                    const result = await response.json();
                    if (result.error) throw new Error(result.error);

                    // Apply Result
                    get().updatePlayerStats(result.statChanges || {}, result.hpChange || 0);

                    // Add XP if provided
                    if (result.xpGained) {
                        const currentPlayer = get().player;
                        let newXP = { ...currentPlayer.xp };
                        let newStats = { ...currentPlayer.stats };

                        Object.entries(result.xpGained).forEach(([stat, amount]) => {
                            // Ensure stat exists in XP object (fallback)
                            if (typeof newXP[stat] === 'undefined') newXP[stat] = 0;

                            newXP[stat] = Number(newXP[stat]) + Number(amount);

                            // Level Up Threshold: 3 XP
                            if (newXP[stat] >= 3) {
                                newStats[stat as keyof PlayerStats] = (newStats[stat as keyof PlayerStats] || 0) + 1;
                                newXP[stat] -= 3;
                                console.log(`Leveled Up ${stat}!`);
                            }
                        });

                        // Update State with new XP and Stats
                        set(s => ({
                            player: {
                                ...s.player,
                                stats: newStats,
                                xp: newXP
                            }
                        }));
                    }

                    const newHistory = [...get().narrativeHistory, result.narrative];
                    const newTurnCount = get().turnCount + 1;

                    set({
                        narrativeHistory: newHistory,
                        turnCount: newTurnCount,
                        lastResolution: result,
                        isProcessing: false,
                    });

                    // Check Game Over
                    const currentState = get();
                    if (currentState.gameStatus === 'lost') return;
                    if (newTurnCount >= 10) {
                        set({ gameStatus: 'won', currentSituation: null });
                        return;
                    }

                } catch (error) {
                    console.error("Resolution Error:", error);
                    // On error, maybe return card? Or just stuck.
                    // For now resetting processing.
                    set({ isProcessing: false });
                }
            },

            craftCard: async (cardA, cardB) => {
                set({ isProcessing: true });
                try {
                    const response = await fetch('/api/craft', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ cardA, cardB, language: get().language })
                    });

                    const newCard = await response.json();
                    if (newCard.error) throw new Error(newCard.error);

                    // Crafting Logic: Remove Materials from Hand -> Discard, Add Result to Hand
                    set(state => {
                        const hand = [...state.player.hand];
                        const discard = [...state.player.discardPile];

                        // Remove cardA
                        const idxA = hand.findIndex(c => c.id === cardA.id);
                        if (idxA > -1) {
                            discard.push(hand[idxA]);
                            hand.splice(idxA, 1);
                        }

                        // Remove cardB
                        const idxB = hand.findIndex(c => c.id === cardB.id);
                        if (idxB > -1) {
                            discard.push(hand[idxB]);
                            hand.splice(idxB, 1);
                        }

                        return {
                            player: {
                                ...state.player,
                                hand: [...hand, newCard], // Add new card to hand
                                discardPile: discard,
                            },
                            discoveredCards: [...state.discoveredCards, newCard],
                            isProcessing: false
                        };
                    });

                    return newCard; // Return for UI to show
                } catch (error) {
                    console.error("Crafting Error:", error);
                    set({ isProcessing: false });
                }
            },

            addCardToDeck: (card) => set((state) => ({
                player: {
                    ...state.player,
                    deck: [...state.player.deck, card],
                }
            })),

            initializeGame: () => {
                const state = get();
                // Prevent re-initialization if game is active or processing
                if (state.currentSituation || state.isProcessing) return;

                // Set Initial Deck based on Language + Discovered Cards
                const initialDeck = state.language === 'ko' ? [...INITIAL_CARDS_KO] : [...INITIAL_CARDS_EN];
                // Filter out duplicates if discovered cards are already in initial? Usually not needed if unique.
                // We just append discovered cards to the deck pool.
                const fullDeck = [...initialDeck, ...state.discoveredCards];

                set(s => ({
                    player: {
                        ...s.player,
                        deck: fullDeck,
                        hand: [],
                        discardPile: []
                    }
                }));

                // Fill hand to 5
                const cardsNeeded = 5;
                for (let i = 0; i < cardsNeeded; i++) {
                    get().drawCard();
                }

                // Initial Situation - NOW AI GENERATED
                // We set processing true, and UI will show "Thinking..."
                set({ currentSituation: null, isProcessing: true });

                get().nextSituation();
            },

            nextSituation: async () => {
                set({ isProcessing: true });
                const state = get();
                try {
                    const isFirst = state.turnCount === 0 && state.narrativeHistory.length === 0;
                    const prompt = isFirst
                        ? "Start a new fantasy adventure. Describe the initial setting."
                        : state.narrativeHistory[state.narrativeHistory.length - 1] || "The adventure continues.";

                    const situationResponse = await fetch('/api/situation', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            previousNarrative: prompt,
                            turnCount: state.turnCount,
                            language: state.language
                        })
                    });

                    const nextSituation = await situationResponse.json();

                    // Draw cards until hand is 5
                    const currentHandSize = state.player.hand.length;
                    const cardsNeeded = 5 - currentHandSize;
                    for (let i = 0; i < cardsNeeded; i++) {
                        get().drawCard();
                    }

                    get().setSituation(nextSituation);
                } catch (error) {
                    console.error("Next Situation Error", error);
                    set({ isProcessing: false });
                }
            },

            toggleCrafting: () => set(state => ({
                isCrafting: !state.isCrafting,
                selectedForCrafting: [] // reset selection on toggle
            })),

            selectCardForCrafting: (card: Card) => set(state => {
                const selected = state.selectedForCrafting;
                const index = selected.findIndex(c => c.id === card.id);

                if (index >= 0) {
                    // Deselect
                    return { selectedForCrafting: selected.filter(c => c.id !== card.id) };
                } else {
                    // Select (max 2)
                    if (selected.length >= 2) return {};
                    return { selectedForCrafting: [...selected, card] };
                }
            }),

            resetCraftingSelection: () => set({ selectedForCrafting: [] }),




            resetGame: () => {
                set({
                    player: {
                        hp: 100,
                        maxHp: 100,
                        stats: generateRandomStats(),
                        xp: { strength: 0, dexterity: 0, intelligence: 0, intuition: 0, charm: 0, luck: 0 },
                        deck: [], // Will be set in initializeGame
                        hand: [],
                        discardPile: [],
                    },
                    currentSituation: null,
                    isProcessing: false,
                    isCrafting: false,
                    selectedForCrafting: [],
                    gameStatus: 'playing',
                    turnCount: 0,
                    narrativeHistory: [],
                    worldState: {
                        location: 'Unknown',
                        timeOfDay: 'Day',
                        activeQuest: 'Survive',
                        inventory: []
                    },
                    endingData: undefined
                });
                get().initializeGame();
            },

            resetCollection: () => {
                set({ discoveredCards: [] });
                // Force reload to reset state cleanly
                window.location.reload();
            },

            generateEnding: async () => {
                const state = get();
                try {
                    const response = await fetch('/api/ending', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            playerStats: state.player.stats,
                            narrativeHistory: state.narrativeHistory,
                            gameStatus: state.gameStatus,
                            turnCount: state.turnCount,
                            language: state.language
                        })
                    });
                    const data = await response.json();
                    set({ endingData: data });
                } catch (error) {
                    console.error("Ending Gen Error", error);
                }
            },

            setLanguage: (language: 'en' | 'ko') => set({ language }),

        }),
        {
            name: 'alchemist-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                discoveredCards: state.discoveredCards,
                language: state.language,
                tutorial: state.tutorial
            }), // Only persist these fields
        }
    )
);

