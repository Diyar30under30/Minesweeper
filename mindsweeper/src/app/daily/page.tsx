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
import { Calendar, CheckCircle } from 'lucide-react';

export default function DailyPage() {
  const { startDaily, status, elapsedMs, isDaily } = useGameStore();
  const [today] = useState(getTodayString);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const record = getDailyRecord(today);
      if (record?.completed) setAlreadyCompleted(true);

      const config = getDailyConfig(today);
      const rng = getDailyRng(today);
      startDaily(today, rng, config);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);

  useEffect(() => {
    if ((status === 'won' || status === 'lost') && isDaily) {
      const record = getDailyRecord(today);
      if (!record?.completed) {
        saveDailyRecord({
          date: today,
          completed: true,
          duration: Math.floor(elapsedMs / 1000),
          result: status,
        });
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, isDaily]);

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-purple-500" />
            <h1 className="text-2xl font-bold text-[var(--fg)]">Daily Challenge</h1>
          </div>
          <p className="text-sm text-[var(--fg-muted)]">{formatDate(today)}</p>
          <p className="text-xs text-[var(--fg-muted)] mt-1">
            Same board for everyone today · 16×16 · 40 mines · +150 coins on win
          </p>
        </div>

        {alreadyCompleted && (
          <div className="mb-4 p-3 rounded-xl border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/40 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-blue-500 shrink-0" />
            <p className="text-sm text-blue-700 dark:text-blue-300">
              You already completed today&apos;s challenge! Come back tomorrow.
            </p>
          </div>
        )}

        <div className="rounded-xl shadow-lg border border-[var(--border)] bg-[var(--card)] p-4">
          <GameHeader />
          <Board />
          <Controls />
          <AICoach />
          <GameOverModal />
        </div>

        <p className="text-xs text-center text-[var(--fg-muted)] mt-3">
          Left click to reveal · Right click to flag · Double click to chord reveal
        </p>
      </div>
    </div>
  );
}
