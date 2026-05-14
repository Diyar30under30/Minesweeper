'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import Board from '@/components/game/Board';
import GameHeader from '@/components/game/GameHeader';
import GameOverModal from '@/components/game/GameOverModal';
import { Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BlitzPage() {
  const { startBlitz, isBlitz, blitzScore, blitzTimeLeft, status } = useGameStore();

  useEffect(() => {
    startBlitz();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="mb-4 text-center">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Zap className="w-6 h-6 text-yellow-500" />
            <span className="bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
              Blitz Mode
            </span>
          </h1>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            8×8 board · 8 mines · 2-minute race · Score as many points as you can!
          </p>
        </div>

        {/* Score rules */}
        <div className="flex justify-center gap-4 mb-4 text-xs text-[var(--fg-muted)]">
          <span className="text-green-600 dark:text-green-400">+10 per cell</span>
          <span className="text-blue-600 dark:text-blue-400">+500 win bonus</span>
          <span className="text-red-500">−200 mine hit</span>
        </div>

        <div className="rounded-xl shadow-lg border border-[var(--border)] bg-[var(--card)] p-4">
          <GameHeader />
          <Board />
          <div className="mt-3 flex justify-center">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => startBlitz()}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--card-hover)] transition-all"
            >
              <Zap className="w-4 h-4" />
              New Blitz
            </motion.button>
          </div>
          <GameOverModal />
        </div>

        <p className="text-xs text-center text-[var(--fg-muted)] mt-3">
          Left click to reveal · Right click to flag · Race against the clock!
        </p>
      </div>
    </div>
  );
}
