'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useSkin } from '@/contexts/SkinContext';
import { RefreshCw, Trophy, Skull, Coins } from 'lucide-react';
import { playWin, playExplosion } from '@/lib/sound';
import clsx from 'clsx';

export default function GameOverModal() {
  const {
    status, elapsedMs, newGame, startBlitz, difficulty,
    isDaily, isBlitz, blitzScore, coinsEarned,
    newlyUnlockedAchievements, clearNewAchievements,
  } = useGameStore();
  const { addCoinsToWallet } = useSkin();

  const show = status === 'won' || status === 'lost';
  const won = status === 'won';

  // Play sound and sync coin wallet display
  useEffect(() => {
    if (show) {
      if (won) playWin();
      else playExplosion();
      addCoinsToWallet(0); // trigger re-read from localStorage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  // Clear achievement notifications after a delay
  useEffect(() => {
    if (newlyUnlockedAchievements.length === 0) return;
    const t = setTimeout(() => clearNewAchievements(), 8000);
    return () => clearTimeout(t);
  }, [newlyUnlockedAchievements, clearNewAchievements]);

  function formatTime(ms: number) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const dec = Math.floor((ms % 1000) / 100);
    if (m > 0) return `${m}m ${s}s`;
    return `${s}.${dec}s`;
  }

  const totalAchievementCoins = newlyUnlockedAchievements.reduce((s, a) => s + a.rewardCoins, 0);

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
              : 'bg-red-50 dark:bg-red-950/40 border-red-400 dark:border-red-600',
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
            won ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300',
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
            <div className="flex items-center justify-center gap-1.5 mb-2 text-yellow-600 dark:text-yellow-400">
              <Coins className="w-4 h-4" />
              <span className="text-sm font-semibold">+{coinsEarned} coins</span>
            </div>
          )}

          {/* Newly unlocked achievements */}
          <AnimatePresence>
            {newlyUnlockedAchievements.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-3 space-y-1"
              >
                <p className="text-xs font-semibold text-purple-600 dark:text-purple-300 uppercase tracking-wide">
                  Achievement{newlyUnlockedAchievements.length > 1 ? 's' : ''} Unlocked!
                </p>
                {newlyUnlockedAchievements.map(a => (
                  <div
                    key={a.id}
                    className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/40 border border-purple-300 dark:border-purple-700"
                  >
                    <span className="text-lg">{a.icon}</span>
                    <div className="text-left">
                      <p className="text-xs font-bold text-purple-700 dark:text-purple-200">{a.name}</p>
                      <p className="text-xs text-purple-500 dark:text-purple-400">+{a.rewardCoins} 🪙</p>
                    </div>
                  </div>
                ))}
                {totalAchievementCoins > 0 && (
                  <p className="text-xs text-purple-500 dark:text-purple-400">
                    +{totalAchievementCoins} bonus coins from achievements
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!isDaily && (
            <div className="flex gap-2 justify-center">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => isBlitz ? startBlitz() : newGame(difficulty)}
                className={clsx(
                  'flex items-center gap-2 px-5 py-2 rounded-full font-semibold text-sm text-white',
                  won ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700',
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
