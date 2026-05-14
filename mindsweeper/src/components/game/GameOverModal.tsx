'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { RefreshCw, Trophy, Skull } from 'lucide-react';
import clsx from 'clsx';

export default function GameOverModal() {
  const { status, elapsedTime, minesLeft, config, newGame, difficulty, isDaily } = useGameStore();

  const show = status === 'won' || status === 'lost';
  const won = status === 'won';

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${s}s`;
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className={clsx(
            'mt-4 p-4 rounded-xl border-2 text-center',
            won
              ? 'bg-green-50 dark:bg-green-950/40 border-green-400 dark:border-green-600'
              : 'bg-red-50 dark:bg-red-950/40 border-red-400 dark:border-red-600'
          )}
        >
          <div className="flex justify-center mb-2">
            {won ? (
              <Trophy className="w-8 h-8 text-yellow-500" />
            ) : (
              <Skull className="w-8 h-8 text-red-500" />
            )}
          </div>
          <h2 className={clsx(
            'text-xl font-bold mb-1',
            won ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
          )}>
            {won ? 'You cleared the field! 🎉' : 'Boom! 💥'}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {won ? `Completed in ${formatTime(elapsedTime)}` : `Survived for ${formatTime(elapsedTime)}`}
          </p>

          {!isDaily && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => newGame(difficulty)}
              className={clsx(
                'flex items-center gap-2 mx-auto px-5 py-2 rounded-full font-semibold text-sm',
                won
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-red-600 hover:bg-red-700 text-white'
              )}
            >
              <RefreshCw className="w-4 h-4" />
              Play Again
            </motion.button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
