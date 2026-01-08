import { useState } from 'react';
import { useGameStore } from '@/lib/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Dices } from 'lucide-react';

export function DiceRollUI() {
    const { isRolling, pendingCard, submitRoll, cancelRoll } = useGameStore();
    const [rollState, setRollState] = useState<'idle' | 'rolling' | 'result'>('idle');
    const [currentValue, setCurrentValue] = useState(20);

    if (!isRolling || !pendingCard) return null;

    const handleRoll = () => {
        setRollState('rolling');

        let steps = 0;
        const maxSteps = 20;
        const interval = setInterval(() => {
            setCurrentValue(Math.floor(Math.random() * 20) + 1);
            steps++;
            if (steps > maxSteps) {
                clearInterval(interval);
                const finalValue = Math.floor(Math.random() * 20) + 1;
                setCurrentValue(finalValue);
                setRollState('result');

                setTimeout(() => {
                    submitRoll(finalValue);
                    // Helper to reset local state after submission (component unmounts anyway)
                    setRollState('idle');
                }, 1000);
            }
        }, 80);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-gray-900 border border-amber-500/50 p-8 rounded-2xl max-w-sm w-full text-center shadow-2xl relative"
            >
                <button
                    onClick={cancelRoll}
                    disabled={rollState !== 'idle'}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-300 disabled:opacity-0"
                >
                    ✕
                </button>

                <h2 className="text-2xl font-bold text-amber-500 mb-2">Fate Check</h2>
                <p className="text-gray-400 mb-6">Evaluating <span className="text-white font-bold">{pendingCard.name}</span></p>

                <div className="flex justify-center mb-8">
                    <motion.div
                        animate={rollState === 'rolling' ? { rotate: 360 } : { rotate: 0 }}
                        transition={{ duration: 0.5, repeat: rollState === 'rolling' ? Infinity : 0, ease: "linear" }}
                        className={`w-32 h-32 flex items-center justify-center rounded-full border-4 ${rollState === 'result' ? 'border-amber-400 bg-amber-900/20' : 'border-gray-700 bg-gray-800'
                            }`}
                    >
                        <span className={`text-5xl font-mono font-bold ${rollState === 'result' ? 'text-amber-400' : 'text-gray-300'
                            }`}>
                            {currentValue}
                        </span>
                    </motion.div>
                </div>

                {rollState === 'idle' && (
                    <button
                        onClick={handleRoll}
                        className="w-full py-4 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 rounded-xl font-bold text-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105"
                    >
                        <Dices /> Roll D20
                    </button>
                )}

                {rollState !== 'idle' && (
                    <div className="h-14 flex items-center justify-center text-amber-500 animate-pulse">
                        {rollState === 'rolling' ? 'Fate is turning...' : 'Outcome decided!'}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
