'use client';

import { useEffect, useState } from 'react';
import { getStats, Stats, GameRecord } from '@/lib/storage';
import { DIFFICULTIES } from '@/lib/game';
import { BarChart2, Trophy, Flame, Target, Clock, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    queueMicrotask(() => setStats(getStats()));
  }, []);

  if (!stats) return null;

  const totalGames = stats.totalWins + stats.totalLosses;
  const winRate = totalGames > 0 ? Math.round((stats.totalWins / totalGames) * 100) : 0;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${s}s`;
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <BarChart2 className="w-6 h-6 text-purple-500" />
        <h1 className="text-2xl font-bold">Your Statistics</h1>
      </div>

      {totalGames === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          <p className="text-4xl mb-3">🎮</p>
          <p className="font-medium">No games played yet.</p>
          <p className="text-sm mt-1">Go play some Minesweeper to see stats here!</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <StatCard icon={<Target className="w-5 h-5 text-blue-500" />} label="Win Rate" value={`${winRate}%`} />
            <StatCard icon={<Trophy className="w-5 h-5 text-yellow-500" />} label="Total Wins" value={String(stats.totalWins)} />
            <StatCard icon={<Flame className="w-5 h-5 text-orange-500" />} label="Best Streak" value={String(stats.winStreak)} />
            <StatCard icon={<TrendingUp className="w-5 h-5 text-green-500" />} label="Current Streak" value={String(stats.currentStreak)} />
          </div>

          {/* Best times */}
          <div className="mb-6">
            <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-500" />
              Personal Bests
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(DIFFICULTIES).filter(([k]) => k !== 'custom').map(([key, config]) => {
                const best = stats.bestTimes[key];
                return (
                  <div key={key} className="rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">{config.name}</p>
                    <p className={clsx('text-xl font-bold font-mono', best ? 'text-gray-900 dark:text-white' : 'text-gray-300 dark:text-gray-600')}>
                      {best ? formatTime(best) : '—'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Game history */}
          <div>
            <h2 className="font-semibold text-lg mb-3">Recent Games</h2>
            <div className="space-y-2">
              {stats.games.slice(0, 20).map(game => (
                <GameRow key={game.id} game={game} formatTime={formatTime} formatDate={formatDate} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

function GameRow({
  game, formatTime, formatDate,
}: {
  game: GameRecord;
  formatTime: (s: number) => string;
  formatDate: (ts: number) => string;
}) {
  const diffColors: Record<string, string> = {
    beginner: 'text-green-600 dark:text-green-400',
    intermediate: 'text-yellow-600 dark:text-yellow-400',
    expert: 'text-red-600 dark:text-red-400',
  };

  const completion = game.totalSafe > 0
    ? Math.round((game.cellsRevealed / game.totalSafe) * 100)
    : 0;

  return (
    <div className={clsx(
      'flex items-center justify-between rounded-lg px-3 py-2 border text-sm',
      game.result === 'won'
        ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800'
        : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'
    )}>
      <div className="flex items-center gap-2">
        <span>{game.result === 'won' ? '✅' : '💥'}</span>
        <span className={clsx('font-medium capitalize', diffColors[game.difficulty] ?? 'text-gray-700 dark:text-gray-300')}>
          {game.difficulty}
        </span>
        <span className="text-gray-400 dark:text-gray-500">{game.boardSize}</span>
      </div>
      <div className="flex items-center gap-3 text-right">
        <span className="text-gray-500 dark:text-gray-400">{completion}% cleared</span>
        <span className="font-mono font-semibold">{formatTime(game.duration)}</span>
        <span className="text-gray-400 dark:text-gray-500 text-xs">{formatDate(game.completedAt)}</span>
      </div>
    </div>
  );
}
