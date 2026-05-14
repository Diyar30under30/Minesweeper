'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Bomb, Timer, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

export default function GameHeader() {
  const { status, minesLeft, elapsedTime, tick, newGame, difficulty, config, isDaily } = useGameStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (status === 'playing') {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status, tick]);

  const faceEmoji = status === 'won' ? '😎' : status === 'lost' ? '😵' : status === 'playing' ? '🙂' : '😀';

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}:${String(sec).padStart(2, '0')}` : String(s);
  };

  return (
    <div className={clsx(
      'flex items-center justify-between px-4 py-3 rounded-lg mb-3',
      'bg-gray-200 dark:bg-gray-700 border border-gray-300 dark:border-gray-600'
    )}>
      {/* Mines left */}
      <div className="flex items-center gap-1.5 min-w-[64px]">
        <Bomb className="w-4 h-4 text-red-500" />
        <span className="font-mono font-bold text-lg text-red-500 tabular-nums">
          {String(Math.max(0, minesLeft)).padStart(3, '0')}
        </span>
      </div>

      {/* Smiley / reset */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => isDaily ? undefined : newGame(difficulty)}
        className={clsx(
          'text-2xl w-10 h-10 flex items-center justify-center rounded-full',
          'hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors',
          isDaily && 'cursor-default'
        )}
        title={isDaily ? 'Daily challenge' : 'New game'}
      >
        {faceEmoji}
      </motion.button>

      {/* Timer */}
      <div className="flex items-center gap-1.5 min-w-[64px] justify-end">
        <Timer className="w-4 h-4 text-blue-500" />
        <span className="font-mono font-bold text-lg text-blue-500 tabular-nums">
          {formatTime(Math.min(999, elapsedTime))}
        </span>
      </div>
    </div>
  );
}
