'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Bomb, Timer, RotateCcw, Zap } from 'lucide-react';
import clsx from 'clsx';

export default function GameHeader() {
  const { status, minesLeft, elapsedMs, tick, newGame, difficulty, config, isDaily, isBlitz, blitzTimeLeft, blitzScore } = useGameStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (status === 'playing') {
      intervalRef.current = setInterval(tick, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [status, tick]);

  const faceEmoji = status === 'won' ? '😎' : status === 'lost' ? '😵' : status === 'playing' ? '🙂' : '😀';

  function formatTime(ms: number) {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    const dec = Math.floor((ms % 1000) / 100);
    if (m > 0) return `${m}:${String(s).padStart(2, '0')}`;
    return `${s}.${dec}`;
  }

  function formatBlitz(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  const timerDisplay = isBlitz
    ? formatBlitz(blitzTimeLeft)
    : formatTime(elapsedMs);

  const timerColor = isBlitz && blitzTimeLeft <= 30
    ? 'text-red-500 animate-pulse'
    : 'text-blue-500 dark:text-blue-400';

  return (
    <div className={clsx(
      'flex items-center justify-between px-4 py-2.5 rounded-lg mb-3',
      'border',
      'bg-[var(--bg-secondary)] border-[var(--border)]',
    )}>
      {/* Left: mines / blitz score */}
      <div className="flex items-center gap-1.5 min-w-[72px]">
        {isBlitz ? (
          <>
            <Zap className="w-4 h-4 text-yellow-500" />
            <span className="font-mono font-bold text-lg text-yellow-500 tabular-nums">
              {blitzScore}
            </span>
          </>
        ) : (
          <>
            <Bomb className="w-4 h-4 text-red-500" />
            <span className="font-mono font-bold text-lg text-red-500 tabular-nums">
              {String(Math.max(0, minesLeft)).padStart(3, '0')}
            </span>
          </>
        )}
      </div>

      {/* Centre: face / reset */}
      <motion.button
        whileTap={{ scale: 0.88 }}
        onClick={() => {
          if (isDaily) return;
          if (isBlitz) { const { startBlitz } = useGameStore.getState(); startBlitz(); }
          else newGame(difficulty);
        }}
        className={clsx(
          'text-2xl w-10 h-10 flex items-center justify-center rounded-full transition-colors',
          'hover:bg-[var(--card-hover)]',
          isDaily && 'cursor-default'
        )}
        title={isDaily ? 'Daily challenge' : 'New game'}
      >
        {faceEmoji}
      </motion.button>

      {/* Right: timer */}
      <div className={clsx('flex items-center gap-1.5 min-w-[72px] justify-end', timerColor)}>
        <Timer className="w-4 h-4" />
        <span className="font-mono font-bold text-lg tabular-nums">
          {timerDisplay}
        </span>
      </div>
    </div>
  );
}
