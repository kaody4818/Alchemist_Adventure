'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/lib/store/gameStore';
import { StatBar } from '@/app/components/game/StatBar';
import { Hand } from '@/app/components/game/Hand';
import { CraftingView } from '@/app/components/game/CraftingView';
import { GameOverView } from '@/app/components/game/GameOverView';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer } from 'lucide-react';
import { translations } from '@/lib/content/translations';
import ResolutionView from '@/app/components/game/ResolutionView';
import { TutorialOverlay } from '@/app/components/game/TutorialOverlay';
import { DiceRollUI } from '@/app/components/game/DiceRollUI';

export default function GamePage() {
  const [mounted, setMounted] = useState(false);
  const { currentSituation, lastResolution, initializeGame, isProcessing, isCrafting, toggleCrafting, gameStatus, language } = useGameStore();

  const t = translations[language];

  useEffect(() => {
    setMounted(true);
    initializeGame();
  }, [initializeGame]);

  if (!mounted) return <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">Loading...</div>;

  return (
    <main className="min-h-screen bg-gray-950 text-white overflow-hidden flex flex-col p-4 relative">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-950 to-black opacity-50 z-0 pointer-events-none" />

      <div className="relative z-10 w-full max-w-4xl mx-auto flex items-start gap-4">
        <div className="flex-1">
          <StatBar />
        </div>
        <button
          onClick={toggleCrafting}
          className="p-3 bg-gray-800 rounded-lg border border-gray-600 hover:bg-amber-900/50 hover:border-amber-500 transition-colors text-amber-500"
          title={t.openCrafting}
        >
          <Hammer size={24} />
        </button>
        <button
          onClick={() => useGameStore.getState().resetTutorial()}
          className="p-3 bg-gray-800 rounded-lg border border-gray-600 hover:bg-blue-900/50 hover:border-blue-500 transition-colors text-blue-500"
          title="Reset Tutorial"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
        </button>
      </div>

      <AnimatePresence>
        {isCrafting && <CraftingView />}
      </AnimatePresence>

      <AnimatePresence>
        {(currentSituation === null && gameStatus !== 'playing') && <GameOverView />}
      </AnimatePresence>

      {/* Middle: Situation OR Resolution */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
        <AnimatePresence mode='wait'>
          {lastResolution ? (
            <motion.div
              key="resolution"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <ResolutionView />
            </motion.div>
          ) : currentSituation ? (
            <motion.div
              key="situation"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center p-8 bg-gray-900/80 border border-gray-600 rounded-2xl max-w-2xl backdrop-blur-sm shadow-2xl"
            >
              <div className="text-8xl mb-6">{currentSituation.emoji || '❓'}</div>
              <h2 className="text-2xl font-bold mb-4 text-amber-500">{t.situationEncountered}</h2>
              <p className="text-xl leading-relaxed text-gray-200">{currentSituation.description}</p>
            </motion.div>
          ) : (
            <div key="loading" className="text-gray-500 animate-pulse">{t.exploring}</div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom: Hand */}
      <div className="relative z-10 w-full max-w-6xl mx-auto mt-auto">
        {/* Interaction Zone Hint */}
        <div className="text-center mb-4 text-gray-500 text-sm">
          {isProcessing ? t.aiThinking : t.selectCard}
        </div>
        <Hand />
      </div>

      <TutorialOverlay />
      <DiceRollUI />
    </main>
  );
}
