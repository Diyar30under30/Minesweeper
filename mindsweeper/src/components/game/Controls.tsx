'use client';

import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { DIFFICULTIES } from '@/lib/game';
import { Brain, RefreshCw, Zap } from 'lucide-react';
import clsx from 'clsx';

const DIFFICULTY_STYLES: Record<string, { label: string; color: string }> = {
  beginner: { label: 'Beginner', color: 'text-green-600 dark:text-green-400' },
  intermediate: { label: 'Medium', color: 'text-yellow-600 dark:text-yellow-400' },
  expert: { label: 'Expert', color: 'text-red-600 dark:text-red-400' },
};

export default function Controls() {
  const { difficulty, newGame, startBlitz, toggleAiMode, aiMode, isDaily, isBlitz } = useGameStore();

  if (isDaily) {
    return (
      <div className="flex items-center justify-center gap-3 mt-3">
        <AiButton aiMode={aiMode} toggleAiMode={toggleAiMode} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
      {Object.entries(DIFFICULTY_STYLES).map(([key, { label, color }]) => (
        <motion.button
          key={key}
          whileTap={{ scale: 0.95 }}
          onClick={() => newGame(key)}
          className={clsx(
            'px-3 py-1.5 rounded-full text-sm font-semibold border transition-all',
            (difficulty === key && !isBlitz)
              ? 'bg-[var(--fg)] text-[var(--bg)] border-transparent shadow'
              : clsx('bg-transparent border-[var(--border)] hover:bg-[var(--card-hover)]', color)
          )}
        >
          {label}
        </motion.button>
      ))}

      {/* Blitz button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => startBlitz()}
        className={clsx(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border transition-all',
          isBlitz
            ? 'bg-yellow-500 text-white border-transparent shadow'
            : 'border-[var(--border)] text-yellow-600 dark:text-yellow-400 hover:bg-[var(--card-hover)]'
        )}
        title="Blitz: 8×8, 2-minute race for score"
      >
        <Zap className="w-3.5 h-3.5" />
        Blitz
      </motion.button>

      <div className="w-px h-5 bg-[var(--border)]" />

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => isBlitz ? startBlitz() : newGame(difficulty)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--card-hover)] transition-all"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        New
      </motion.button>

      <AiButton aiMode={aiMode} toggleAiMode={toggleAiMode} />
    </div>
  );
}

function AiButton({ aiMode, toggleAiMode }: { aiMode: boolean; toggleAiMode: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={toggleAiMode}
      className={clsx(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border transition-all',
        aiMode
          ? 'bg-purple-600 text-white border-transparent shadow shadow-purple-500/30'
          : 'border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--card-hover)]'
      )}
      title="Toggle AI Coach"
    >
      <Brain className="w-3.5 h-3.5" />
      AI Coach
    </motion.button>
  );
}
