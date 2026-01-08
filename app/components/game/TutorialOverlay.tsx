import { useEffect, useState } from 'react';
import { useGameStore } from '@/lib/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { translations } from '@/lib/content/translations';

export function TutorialOverlay() {
    const { tutorial, markTutorialAsSeen, currentSituation, player, isCrafting, language } = useGameStore();
    const [activeStep, setActiveStep] = useState<string | null>(null);

    const t = translations[language].tutorial;

    useEffect(() => {
        if (!tutorial.hasSeenIntro) {
            setActiveStep('intro');
        } else if (!tutorial.hasSeenSituation && currentSituation) {
            setActiveStep('situation');
        } else if (tutorial.hasSeenSituation && !tutorial.hasSeenHand && currentSituation) {
            setActiveStep('hand');
        } else if (player.hand.length >= 2 && !tutorial.hasSeenCrafting && !isCrafting) {
            setActiveStep('crafting');
        } else {
            setActiveStep(null);
        }
    }, [tutorial, currentSituation, player.hand.length, isCrafting]);

    const handleDismiss = (key: keyof typeof tutorial) => {
        markTutorialAsSeen(key);
    };

    if (!activeStep) return null;

    return (
        <div className="fixed inset-0 z-50 pointer-events-none flex flex-col justify-center items-center">
            <AnimatePresence mode='wait'>
                {activeStep === 'intro' && (
                    <motion.div
                        key="intro"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="bg-black/80 text-white p-8 rounded-2xl max-w-md text-center pointer-events-auto shadow-2xl border border-amber-500/30 backdrop-blur-md"
                    >
                        <h2 className="text-3xl font-bold mb-4 text-amber-500">{t.welcomeTitle}</h2>
                        <p className="mb-6 text-gray-300">
                            {t.welcomeDesc}
                        </p>
                        <button
                            onClick={() => handleDismiss('hasSeenIntro')}
                            className="px-6 py-2 bg-amber-600 hover:bg-amber-500 rounded-lg font-bold transition-colors"
                        >
                            {t.beginJourney}
                        </button>
                    </motion.div>
                )}

                {activeStep === 'situation' && (
                    <motion.div
                        key="situation"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute top-1/2 -translate-y-[180%] pointer-events-auto bg-gray-900/90 p-6 rounded-xl border border-blue-500 text-center max-w-sm"
                    >
                        <div className="text-blue-400 font-bold mb-2">{t.encounterTitle}</div>
                        <p className="text-sm text-gray-300 mb-4">
                            {t.encounterDesc}
                        </p>
                        <button
                            onClick={() => handleDismiss('hasSeenSituation')}
                            className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold"
                        >
                            {t.understood}
                        </button>
                        <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-4 h-4 bg-gray-900 border-b border-r border-blue-500 rotate-45"></div>
                    </motion.div>
                )}

                {activeStep === 'hand' && (
                    <motion.div
                        key="hand"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute bottom-40 pointer-events-auto bg-gray-900/90 p-6 rounded-xl border border-green-500 text-center max-w-sm"
                    >
                        <div className="text-green-400 font-bold mb-2">{t.handTitle}</div>
                        <p className="text-sm text-gray-300 mb-4 whitespace-pre-line">
                            {t.handDesc}
                        </p>
                        <button
                            onClick={() => handleDismiss('hasSeenHand')}
                            className="px-4 py-2 bg-green-600 rounded-lg text-sm font-bold"
                        >
                            {t.gotIt}
                        </button>
                        <div className="absolute left-1/2 -bottom-2 -translate-x-1/2 w-4 h-4 bg-gray-900 border-b border-r border-green-500 rotate-45"></div>
                    </motion.div>
                )}

                {activeStep === 'crafting' && (
                    /* 
                       Match the exact layout of the header in page.tsx:
                       p-4 (main padding) -> max-w-4xl mx-auto -> flex items-start gap-4 
                       The button is the second child (after flex-1 statbar).
                       We need to position this relative to that spot.
                    */
                    <div className="absolute top-0 left-0 w-full p-4 pointer-events-none flex justify-center">
                        <div className="w-full max-w-4xl relative flex justify-end pr-[60px]"> {/* pr is roughly button width + gap? No, button is flex item. */}
                            {/* 
                               Actually, since the parent is flex, the button is "somewhere" on the right.
                               Let's use a simpler approach: 
                               The container is max-w-4xl centered. The button is effectively at the top-right of this container.
                            */}
                            <motion.div
                                key="crafting"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="absolute top-16 right-20 pointer-events-auto bg-gray-900/95 p-6 rounded-xl border border-purple-500 text-center max-w-xs z-50 shadow-2xl"
                            >
                                <div className="absolute top-[-10px] right-4 w-4 h-4 bg-gray-900 border-l border-t border-purple-500 rotate-45"></div>
                                <div className="text-purple-400 font-bold mb-2">{t.alchemyTitle}</div>
                                <p className="text-sm text-gray-300 mb-4">
                                    {t.alchemyDesc}
                                </p>
                                <button
                                    onClick={() => handleDismiss('hasSeenCrafting')}
                                    className="px-4 py-2 bg-purple-600 rounded-lg text-sm font-bold"
                                >
                                    {t.tryLater}
                                </button>
                            </motion.div>
                        </div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
