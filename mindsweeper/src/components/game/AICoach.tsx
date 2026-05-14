'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Brain, Lightbulb } from 'lucide-react';
import clsx from 'clsx';

export default function AICoach() {
  const { aiMode, aiResult, status } = useGameStore();

  if (!aiMode || status === 'idle') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className={clsx(
          'mt-3 p-3 rounded-lg border',
          'bg-purple-50 dark:bg-purple-950/40',
          'border-purple-200 dark:border-purple-800'
        )}
      >
        <div className="flex items-start gap-2">
          <Brain className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-300 mb-1">AI Coach</p>
            {status === 'playing' && aiResult ? (
              <>
                <p className="text-sm text-purple-800 dark:text-purple-200">{aiResult.hint}</p>
                <div className="flex gap-3 mt-2 text-xs text-purple-600 dark:text-purple-400">
                  <span>
                    <span className="font-semibold text-green-600 dark:text-green-400">{aiResult.safeCells.length}</span> safe cells found
                  </span>
                  <span>
                    <span className="font-semibold text-red-600 dark:text-red-400">{aiResult.mineCells.length}</span> certain mines
                  </span>
                </div>
                <div className="mt-2 flex gap-2 text-xs flex-wrap">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-green-400/60 inline-block" /> Safe
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-yellow-300/60 inline-block" /> Low risk
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-orange-400/60 inline-block" /> Medium
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-red-500/60 inline-block" /> High risk
                  </span>
                </div>
              </>
            ) : status === 'won' ? (
              <p className="text-sm text-green-700 dark:text-green-300">You won! Great logical thinking! 🎉</p>
            ) : status === 'lost' ? (
              <p className="text-sm text-red-700 dark:text-red-300">Bad luck. Even AI can&apos;t always avoid guessing. Try again!</p>
            ) : (
              <p className="text-sm text-purple-600 dark:text-purple-400">Click any cell to start — I&apos;ll analyze probabilities as you play.</p>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
