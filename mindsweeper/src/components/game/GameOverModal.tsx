'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useSkin } from '@/contexts/SkinContext';
import { RefreshCw, Trophy, Skull, Coins, Zap } from 'lucide-react';
import clsx from 'clsx';

export default function GameOverModal() {
  const { status, elapsedMs, config, newGame, startBlitz, difficulty, isDaily, isBlitz, blitzScore, coinsEarned } = useGameStore();
  const { addCoinsToWallet } = useSkin();

  const show = status === 'won' || status === 'lost';
  const won = status === 'won';

  // Credit coins when game ends
  useEffect(() => {
    if (show && coinsEarned > 0) {
      addCoinsToWallet(coinsEarned);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  function formatTime(ms: number) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const dec = Math.floor((ms % 1000) / 100);
    if (m > 0) return `${m}m ${s}s`;
    return `${s}.${dec}s`;
  }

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
            {isBlitz
              ? (won ? `Cleared! Score: ${blitzScore}` : `Time's up! Score: ${blitzScore}`)
              : (won ? 'Board cleared! 🎉' : 'Boom! 💥')}
          </h2>

          <p className="text-sm text-[var(--fg-muted)] mb-2">
            {won ? `Completed in ${formatTime(elapsedMs)}` : `Survived ${formatTime(elapsedMs)}`}
          </p>

          {/* Coins earned */}
          {coinsEarned > 0 && (
            <div className="flex items-center justify-center gap-1.5 mb-3 text-yellow-600 dark:text-yellow-400">
              <Coins className="w-4 h-4" />
              <span className="text-sm font-semibold">+{coinsEarned} coins earned</span>
            </div>
          )}

          {!isDaily && (
            <div className="flex gap-2 justify-center">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => isBlitz ? startBlitz() : newGame(difficulty)}
                className={clsx(
                  'flex items-center gap-2 px-5 py-2 rounded-full font-semibold text-sm text-white',
                  won ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                )}
              >
                <RefreshCw className="w-4 h-4" />
                Play Again
              </motion.button>

              {isBlitz && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => newGame('beginner')}
                  className="flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm border border-[var(--border)] text-[var(--fg)] hover:bg-[var(--card-hover)]"
                >
                  Normal Mode
                </motion.button>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
