'use client';

import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { DIFFICULTIES } from '@/lib/game';
import { Brain, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

const DIFFICULTY_LABELS = {
  beginner: { label: 'Beginner', color: 'text-green-600 dark:text-green-400' },
  intermediate: { label: 'Medium', color: 'text-yellow-600 dark:text-yellow-400' },
  expert: { label: 'Expert', color: 'text-red-600 dark:text-red-400' },
};

export default function Controls() {
  const { difficulty, newGame, toggleAiMode, aiMode, status, isDaily } = useGameStore();

  if (isDaily) {
    return (
      <div className="flex items-center justify-center gap-3 mt-3">
        <AiButton aiMode={aiMode} toggleAiMode={toggleAiMode} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
      {Object.entries(DIFFICULTY_LABELS).map(([key, { label, color }]) => (
        <motion.button
          key={key}
          whileTap={{ scale: 0.95 }}
          onClick={() => newGame(key)}
          className={clsx(
            'px-4 py-1.5 rounded-full text-sm font-semibold border transition-all',
            difficulty === key
              ? 'bg-gray-800 dark:bg-gray-100 text-white dark:text-gray-900 border-transparent shadow-md'
              : 'bg-transparent border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          )}
        >
          <span className={difficulty === key ? '' : color}>{label}</span>
        </motion.button>
      ))}

      <div className="w-px h-5 bg-gray-300 dark:bg-gray-600" />

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => newGame(difficulty)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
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
          ? 'bg-purple-600 dark:bg-purple-500 text-white border-transparent shadow-md shadow-purple-500/20'
          : 'bg-transparent border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
      )}
      title="Toggle AI Coach — see mine probabilities"
    >
      <Brain className="w-3.5 h-3.5" />
      AI Coach
    </motion.button>
  );
}
