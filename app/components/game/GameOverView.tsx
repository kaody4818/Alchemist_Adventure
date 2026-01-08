'use client';

import { useGameStore } from '@/lib/store/gameStore';
import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Loader2, RefreshCw, Trophy, Skull } from 'lucide-react';
import { translations } from '@/lib/content/translations';

export function GameOverView() {
    const { gameStatus, player, turnCount, endingData, generateEnding, resetGame, language } = useGameStore();

    const isWin = gameStatus === 'won';
    const t = translations[language];

    useEffect(() => {
        if (!endingData) {
            generateEnding();
        }
    }, [endingData, generateEnding]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-8 text-center"
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className={`max-w-2xl w-full p-8 rounded-3xl border-2 ${isWin ? 'border-amber-500 bg-amber-950/30' : 'border-red-900 bg-red-950/30'} backdrop-blur-md`}
            >
                <div className="mb-6 flex justify-center">
                    {isWin ? <Trophy size={64} className="text-amber-500" /> : <Skull size={64} className="text-red-500" />}
                </div>

                <h1 className={`text-5xl font-bold mb-2 ${isWin ? 'text-amber-500' : 'text-red-500'}`}>
                    {isWin ? t.victory : t.gameOver}
                </h1>

                <p className="text-gray-400 mb-8 text-lg">
                    {isWin ? t.survived : t.journeyEnds}
                </p>

                {endingData ? (
                    <div className="bg-black/40 p-6 rounded-xl mb-8 border border-white/10 text-left">
                        <h3 className="text-xl font-serif text-white mb-2 pb-2 border-b border-white/10">
                            {endingData.title}
                        </h3>
                        <p className="text-gray-300 italic leading-relaxed">
                            "{endingData.epilogue}"
                        </p>
                        <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-sm text-gray-400">
                            <span>{t.turnsSurvived}: {turnCount}</span>
                            <span>{t.score}: {endingData.score}</span>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="animate-spin mb-4 text-gray-500" size={32} />
                        <p className="text-gray-500 animate-pulse">{t.inscribing}</p>
                    </div>
                )}

                {/* Final Stats Summary */}
                <div className="flex justify-center gap-4 mb-8 text-sm text-gray-500">
                    <div>STR: {player.stats.strength}</div>
                    <div>INT: {player.stats.intelligence}</div>
                    <div>DEX: {player.stats.dexterity}</div>
                    {/* Add others if space permits */}
                </div>

                <button
                    onClick={resetGame}
                    className={`px-8 py-3 rounded-full font-bold text-white flex items-center gap-2 mx-auto transition-transform active:scale-95 ${isWin ? 'bg-amber-600 hover:bg-amber-500' : 'bg-red-700 hover:bg-red-600'
                        }`}
                >
                    <RefreshCw size={20} />
                    {t.playAgain}
                </button>

            </motion.div>
        </motion.div>
    );
}
