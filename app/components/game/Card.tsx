'use client';

import { Card as CardType } from '@/lib/types';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface CardProps {
    card: CardType;
    onClick?: () => void;
    disabled?: boolean;
}

export function Card({ card, onClick, disabled }: CardProps) {
    return (
        <motion.div
            whileHover={!disabled ? { scale: 1.05, y: -10 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
            onClick={!disabled ? onClick : undefined}
            className={clsx(
                "relative w-40 h-60 bg-gray-800 border-2 rounded-xl p-4 flex flex-col items-center justify-between shadow-xl cursor-pointer select-none transition-colors",
                disabled ? "opacity-50 grayscale cursor-not-allowed border-gray-600" : "border-amber-500/50 hover:border-amber-400"
            )}
        >
            {/* Header */}
            <div className="w-full text-center border-b border-gray-700 pb-2">
                <h3 className="text-sm font-bold text-amber-100 line-clamp-2 leading-tight h-10 flex items-center justify-center">{card.name}</h3>
                <span className="text-[0.6rem] uppercase tracking-wider text-gray-400">{card.type}</span>
            </div>

            {/* Body / Emoji */}
            <div className="flex-1 flex items-center justify-center text-6xl py-4">
                {card.emoji}
            </div>

            {/* Description */}
            <div className="w-full bg-gray-900/50 rounded p-2 min-h-[3rem]">
                <p className="text-[0.65rem] text-gray-300 leading-tight text-center line-clamp-3">
                    {card.description}
                </p>
            </div>

        </motion.div>
    );
}
