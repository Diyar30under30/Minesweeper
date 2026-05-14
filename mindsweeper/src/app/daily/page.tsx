'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import Board from '@/components/game/Board';
import GameHeader from '@/components/game/GameHeader';
import AICoach from '@/components/game/AICoach';
import Controls from '@/components/game/Controls';
import GameOverModal from '@/components/game/GameOverModal';
import { getDailyConfig, getDailyRng } from '@/lib/daily';
import { getDailyRecord, saveDailyRecord, getTodayString } from '@/lib/storage';
import { Calendar, Clock, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

export default function DailyPage() {
  const { startDaily, status, elapsedTime, isDaily } = useGameStore();
  const [today] = useState(getTodayString);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);

  useEffect(() => {
    const record = getDailyRecord(today);
    if (record?.completed) {
      setAlreadyCompleted(true);
    }

    const config = getDailyConfig(today);
    const rng = getDailyRng(today);
    startDaily(today, rng, config);
  }, [today]);

  // Save result when game ends
  useEffect(() => {
    if ((status === 'won' || status === 'lost') && isDaily) {
      const record = getDailyRecord(today);
      if (!record?.completed) {
        saveDailyRecord({
          date: today,
          completed: true,
          duration: elapsedTime,
          result: status,
        });
        setAlreadyCompleted(false);
      }
    }
  }, [status, isDaily, today, elapsedTime]);

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-purple-500" />
            <h1 className="text-2xl font-bold">Daily Challenge</h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{formatDate(today)}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Same board for everyone today · 16×16 grid · 40 mines
          </p>
        </div>

        {alreadyCompleted && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-blue-500 shrink-0" />
            <p className="text-sm text-blue-700 dark:text-blue-300">
              You already completed today&apos;s challenge! Come back tomorrow for a new one.
            </p>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
          <GameHeader />
          <Board />
          <Controls />
          <AICoach />
          <GameOverModal />
        </div>

        <p className="text-xs text-center text-gray-400 dark:text-gray-500 mt-3">
          Left click to reveal · Right click to flag · Double click to chord reveal
        </p>
      </div>
    </div>
  );
}
