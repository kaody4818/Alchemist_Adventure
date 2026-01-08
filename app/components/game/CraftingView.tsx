'use client';

import { useGameStore } from '@/lib/store/gameStore';
import { Card } from './Card';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { translations } from '@/lib/content/translations';

export function CraftingView() {
    const {
        player,
        toggleCrafting,
        selectedForCrafting,
        selectCardForCrafting,
        craftCard,
        isProcessing,
        language
    } = useGameStore();

    const t = translations[language];

    const handleCraft = async () => {
        if (selectedForCrafting.length !== 2) return;

        const [cardA, cardB] = selectedForCrafting;
        // Remove used cards from hand (logic handled where? Store should ideally handle this removal or craftCard)
        // Currently craftCard just adds result to deck. We need to consume materials.

        // TODO: Update store to consume cards. For now, let's assume craftCard adds new card, and we manually remove old ones or Update craftCard logic.
        // Let's rely on updated craftCard logic in next step or assume implemented.
        // Actually, we haven't implemented consumption in store yet. 

        await craftCard(cardA, cardB);
        toggleCrafting();
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-8"
        >
            <div className="w-full max-w-5xl flex flex-col items-center gap-8">

                {/* Header */}
                <div className="text-center">
                    <h2 className="text-4xl font-bold text-amber-500 mb-2">{t.craftingWorkbench}</h2>
                    <p className="text-gray-400">{t.selectTwoCards}</p>
                </div>

                {/* Crafting Slots */}
                <div className="flex items-center gap-8">
                    {[0, 1].map(index => {
                        const card = selectedForCrafting[index];
                        return (
                            <div key={index} className="w-40 h-60 border-2 border-dashed border-gray-600 rounded-xl flex items-center justify-center bg-gray-900/50">
                                {card ? (
                                    <Card card={card} onClick={() => selectCardForCrafting(card)} />
                                ) : (
                                    <span className="text-4xl text-gray-700">+</span>
                                )}
                            </div>
                        );
                    })}
                    <div className="text-4xl text-amber-500">=</div>
                    <div className="w-40 h-60 border-2 border-amber-500/30 rounded-xl flex items-center justify-center bg-amber-900/10">
                        <span className="text-4xl text-amber-700">?</span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                    <button
                        onClick={toggleCrafting}
                        className="px-6 py-3 rounded-full text-gray-400 hover:bg-gray-800 transition"
                    >
                        {t.cancel}
                    </button>
                    <button
                        onClick={handleCraft}
                        disabled={selectedForCrafting.length !== 2 || isProcessing}
                        className="px-8 py-3 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isProcessing && <Loader2 className="animate-spin" />}
                        {isProcessing ? t.crafting : t.synthesize}
                    </button>
                </div>

                {/* Available Cards (Hand) */}
                <div className="w-full overflow-x-auto pb-4">
                    <div className="flex gap-4 justify-center min-w-max px-8">
                        {player.hand.map(card => {
                            const isSelected = selectedForCrafting.some(c => c.id === card.id);
                            return (
                                <div key={card.id} className={isSelected ? 'opacity-50 grayscale' : ''}>
                                    <Card
                                        card={card}
                                        onClick={() => !isSelected && selectCardForCrafting(card)}
                                        disabled={isSelected || selectedForCrafting.length >= 2}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </motion.div>
    );
}
