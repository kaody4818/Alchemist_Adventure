'use client';

import { useGameStore } from '@/lib/store/gameStore';
import { Card } from './Card';
import { AnimatePresence, motion } from 'framer-motion';

export function Hand() {
    const { player, playCard, isProcessing } = useGameStore();

    return (
        <div className="w-full flex justify-center items-end h-64 pb-4 gap-[-2rem]">
            <div className="flex -space-x-12 hover:space-x-4 transition-all duration-300 px-8">
                <AnimatePresence>
                    {player.hand.map((card, index) => (
                        <motion.div
                            key={`${card.id}-${index}`} // simple key, might need unique id if dupes allowed
                            initial={{ opacity: 0, y: 100, rotate: 0 }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                rotate: (index - (player.hand.length - 1) / 2) * 5
                            }}
                            exit={{ opacity: 0, y: -100, scale: 0.5 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                            style={{ zIndex: index }}
                        >
                            <Card
                                card={card}
                                onClick={() => playCard(card.id)}
                                disabled={isProcessing}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
