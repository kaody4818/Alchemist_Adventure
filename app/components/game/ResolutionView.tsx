'use client';

import { useGameStore } from "@/lib/store/gameStore";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import { PlayerStats } from "@/lib/types";
import { STAT_LABELS, translations } from '@/lib/content/translations';

export default function ResolutionView() {
    const { lastResolution, nextSituation, language } = useGameStore();

    const t = translations[language];

    useEffect(() => {
        // Scroll to top on mount
        window.scrollTo(0, 0);
    }, []);

    // Safety check if lastResolution is somehow null
    if (!lastResolution) return null;

    const { narrative, statChanges, hpChange, newCard } = lastResolution;

    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-8 animate-in fade-in duration-500 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-200 to-amber-500 bg-clip-text text-transparent">
                {t.resolution.resultTitle}
            </h2>

            <div className="bg-gray-800/80 border border-gray-700 p-6 rounded-lg shadow-lg w-full text-center">
                <p className="text-lg text-gray-200 leading-relaxed whitespace-pre-wrap">
                    {narrative}
                </p>
            </div>

            {/* Result Breakdown */}
            {lastResolution.breakdown && (
                <div className="w-full bg-black/40 border border-gray-700 rounded-xl p-4 font-mono text-sm mb-4">
                    {/* 1. Skill Check Section */}
                    <div className="flex justify-between items-center text-gray-400 border-b border-gray-700 pb-2 mb-2">
                        <span className="text-amber-500 font-bold">{t.resolution.skill}</span>
                        <div className="flex flex-col items-end text-white text-xs sm:text-sm">
                            <div className="flex gap-1 items-center">
                                <span className="text-gray-300">{lastResolution.breakdown.primaryStat.value}</span>
                                {lastResolution.breakdown.secondaryStat && (
                                    <>
                                        <span className="text-gray-500">+</span>
                                        <span className="text-purple-300" title={`Synergy: ${lastResolution.breakdown.secondaryStat.name}`}>
                                            {Math.floor(lastResolution.breakdown.secondaryStat.value / 2)}
                                        </span>
                                    </>
                                )}
                                <span className="text-gray-500">+</span>
                                <span>{lastResolution.breakdown.bonus}</span>
                                <span className="text-gray-500">=</span>
                                <span className={`font-bold text-lg ${lastResolution.breakdown.skillScore >= lastResolution.breakdown.difficulty ? 'text-green-500' : 'text-red-500'}`}>
                                    {lastResolution.breakdown.skillScore}
                                </span>
                            </div>
                            {lastResolution.breakdown.secondaryStat && (
                                <span className="text-[10px] text-purple-400 opacity-80">
                                    {STAT_LABELS[lastResolution.breakdown.primaryStat.name.toLowerCase() as keyof PlayerStats]?.[language] || lastResolution.breakdown.primaryStat.name}
                                    {' + '}
                                    {STAT_LABELS[lastResolution.breakdown.secondaryStat.name.toLowerCase() as keyof PlayerStats]?.[language] || lastResolution.breakdown.secondaryStat.name}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-between items-center text-gray-500 text-xs mb-4">
                        <span>VS {t.resolution.difficulty}</span>
                        <span className="font-bold text-gray-300">{lastResolution.breakdown.difficulty}</span>
                    </div>

                    {/* 2. Fate Roll Section */}
                    <div className="border-t border-gray-700 pt-3 mt-3">
                        <div className="flex justify-between items-center">
                            <span className="text-blue-400">{t.resolution.roll}</span>
                            <span className="text-white font-bold text-lg">{lastResolution.breakdown.roll}</span>
                        </div>
                        <div className={`mt-2 text-center font-bold text-xl uppercase tracking-widest 
                            ${lastResolution.fateResult === 'miracle' || lastResolution.fateResult === 'lucky' ? 'text-yellow-400 animate-pulse' :
                                lastResolution.fateResult === 'clean' || lastResolution.fateResult === 'graceful' ? 'text-green-400' :
                                    lastResolution.fateResult === 'struggle' ? 'text-orange-400' : 'text-red-600'
                            }`}>
                            {t.resolution.fate[lastResolution.fateResult as keyof typeof t.resolution.fate] || lastResolution.fateResult}
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-wrap justify-center gap-4">
                {/* Stats */}
                {Object.entries(statChanges || {}).map(([key, value]) => {
                    if (!value) return null;
                    const statKey = key as keyof PlayerStats;
                    const label = STAT_LABELS[statKey]?.[language] || key;
                    return (
                        <div key={key} className="flex items-center space-x-2 bg-gray-900 px-4 py-2 rounded-full border border-gray-700">
                            <span className="uppercase text-xs text-gray-400">{label}</span>
                            <span className={value > 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                                {value > 0 ? `+${value}` : value}
                            </span>
                        </div>
                    );
                })}
                {/* XP */}
                {lastResolution.xpGained && Object.entries(lastResolution.xpGained).map(([key, value]) => {
                    // Only show XP if value > 0
                    if (!value || value <= 0) return null;
                    const statKey = key as keyof PlayerStats;
                    const label = STAT_LABELS[statKey]?.[language] || key;
                    return (
                        <div key={`xp-${key}`} className="flex items-center space-x-2 bg-indigo-900/50 px-4 py-2 rounded-full border border-indigo-500/50">
                            <span className="uppercase text-xs text-gray-300 capitalize">{label} XP</span>
                            <span className="text-indigo-300 font-bold">+{value}</span>
                        </div>
                    )
                })}

                {/* HP */}
                {hpChange !== undefined && hpChange !== 0 && (
                    <div className="flex items-center space-x-2 bg-gray-900 px-4 py-2 rounded-full border border-gray-700">
                        <span className="uppercase text-xs text-gray-400">HP</span>
                        <span className={hpChange > 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                            {hpChange > 0 ? `+${hpChange}` : hpChange}
                        </span>
                    </div>
                )}
            </div>

            {newCard && (
                <div className="text-center animate-bounce">
                    <p className="text-amber-300 transform font-bold">{t.resolution.newCard}</p>
                    <div className="mt-2 text-2xl">{newCard.emoji} {newCard.name}</div>
                </div>
            )}

            <button
                onClick={() => nextSituation()}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 rounded-lg text-white font-bold shadow-lg transform transition-all hover:scale-105 active:scale-95"
            >
                {t.resolution.continue}
            </button>
        </div>
    );
}
