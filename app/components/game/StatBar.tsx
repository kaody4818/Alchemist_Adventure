'use client';

import { useGameStore } from '@/lib/store/gameStore';
import { PlayerStats } from '@/lib/types';
import { motion } from 'framer-motion';
import { translations } from '@/lib/content/translations';
import { Globe } from 'lucide-react';

const STAT_LABELS: Record<keyof PlayerStats, { en: string; ko: string }> = {
    strength: { en: 'Strength', ko: '근력' },
    dexterity: { en: 'Dexterity', ko: '민첩' },
    intelligence: { en: 'Intelligence', ko: '지능' },
    intuition: { en: 'Intuition', ko: '직관' },
    charm: { en: 'Charm', ko: '매력' },
    luck: { en: 'Luck', ko: '행운' },
};

const STAT_ICONS: Record<keyof PlayerStats, string> = {
    strength: '💪',
    dexterity: '🏃',
    intelligence: '🧠',
    intuition: '👁️',
    charm: '💬',
    luck: '🍀',
};

export function StatBar() {
    const { player, language, setLanguage, resetCollection } = useGameStore();
    const { stats, hp, maxHp } = player;

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'ko' : 'en');
    };

    return (
        <div className="flex flex-col gap-4 p-4 bg-gray-900 text-white rounded-lg shadow-lg border border-gray-700">
            {/* HP Bar */}
            <div className="w-full">
                <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">HP</span>
                    <span className="flex items-center gap-4">
                        <span>{hp} / {maxHp}</span>
                        <button
                            onClick={toggleLanguage}
                            className="p-1 rounded bg-gray-700 hover:bg-gray-600 border border-gray-600 text-xs flex items-center gap-1 px-2"
                        >
                            <Globe size={12} />
                            {language === 'en' ? 'KR' : 'EN'}
                        </button>
                        <button
                            onClick={() => {
                                if (confirm("모든 수집된 카드를 초기화하시겠습니까? (Reset Collection?)")) {
                                    resetCollection();
                                }
                            }}
                            className="p-1 rounded bg-red-900/50 hover:bg-red-800 border border-red-700 text-xs text-red-200 px-2"
                            title="Reset Collection"
                        >
                            🚫
                        </button>
                    </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
                    <motion.div
                        className="bg-red-500 h-4 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(hp / maxHp) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {(Object.keys(stats) as Array<keyof PlayerStats>).map((key) => (
                    <div key={key} className="flex items-center justify-between p-2 bg-gray-800 rounded hover:bg-gray-700 transition">
                        <span className="flex items-center gap-2">
                            <span>{STAT_ICONS[key]}</span>
                            <span className="text-sm text-gray-300">{STAT_LABELS[key][language]}</span>
                        </span>
                        <motion.span
                            key={stats[key]}
                            initial={{ scale: 1.5, color: '#fbbf24' }}
                            animate={{ scale: 1, color: '#ffffff' }}
                            className="font-mono font-bold"
                        >
                            {stats[key]}
                        </motion.span>
                    </div>
                ))}
            </div>
        </div>
    );
}
