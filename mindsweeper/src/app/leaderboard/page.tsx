'use client';

import { useEffect, useState } from 'react';
import { getLeaderboard, LeaderboardEntry, addLeaderboardEntry, getStats, getTodayString } from '@/lib/storage';
import { Trophy, Medal, Crown } from 'lucide-react';
import clsx from 'clsx';

const DIFFICULTY_TABS = ['beginner', 'intermediate', 'expert'] as const;
type Difficulty = typeof DIFFICULTY_TABS[number];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  expert: 'Expert',
};

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [tab, setTab] = useState<Difficulty>('beginner');
  const [playerName, setPlayerName] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setEntries(getLeaderboard());
      const saved = localStorage.getItem('mindsweeper_name');
      if (saved) setPlayerName(saved);

      // Check if player has a new best time to submit
      const stats = getStats();
      const bestTime = stats.bestTimes['beginner'] ?? stats.bestTimes['intermediate'] ?? stats.bestTimes['expert'];
      if (bestTime && !localStorage.getItem('mindsweeper_submitted')) {
        setShowForm(true);
      }
    });
  }, []);

  const filtered = entries
    .filter(e => e.difficulty === tab)
    .sort((a, b) => a.time - b.time)
    .slice(0, 20);

  const submitScore = () => {
    if (!playerName.trim()) return;
    localStorage.setItem('mindsweeper_name', playerName);
    localStorage.setItem('mindsweeper_submitted', '1');

    const stats = getStats();
    const bestTime = stats.bestTimes[tab];
    if (bestTime) {
      addLeaderboardEntry({
        name: playerName.trim(),
        time: bestTime,
        difficulty: tab,
        date: getTodayString(),
      });
      setEntries(getLeaderboard());
    }
    setShowForm(false);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}:${String(sec).padStart(2, '0')}` : `${s}s`;
  };

  const rankIcon = (i: number) => {
    if (i === 0) return <Crown className="w-4 h-4 text-yellow-500" />;
    if (i === 1) return <Medal className="w-4 h-4 text-gray-400" />;
    if (i === 2) return <Medal className="w-4 h-4 text-amber-600" />;
    return <span className="text-xs text-gray-400 w-4 text-center">{i + 1}</span>;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-6 h-6 text-yellow-500" />
        <h1 className="text-2xl font-bold">Leaderboard</h1>
      </div>

      {/* Submit form */}
      {showForm && (
        <div className="mb-6 p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800">
          <p className="font-semibold text-purple-700 dark:text-purple-300 mb-2">🎉 You set a new best time! Submit it?</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              placeholder="Your name"
              maxLength={20}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              onKeyDown={e => e.key === 'Enter' && submitScore()}
            />
            <button
              onClick={submitScore}
              className="px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors"
            >
              Submit
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-3 py-2 rounded-lg text-gray-600 dark:text-gray-400 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-4 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
        {DIFFICULTY_TABS.map(d => (
          <button
            key={d}
            onClick={() => setTab(d)}
            className={clsx(
              'flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
              tab === d
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {DIFFICULTY_LABELS[d]}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-3xl mb-2">🏆</p>
          <p>No scores yet for this difficulty. Be the first!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((entry, i) => (
            <div
              key={`${entry.name}-${i}`}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors',
                i === 0
                  ? 'bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800'
                  : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              )}
            >
              <div className="flex items-center justify-center w-6">{rankIcon(i)}</div>
              <div className="flex-1">
                <span className="font-semibold">{entry.name}</span>
                <span className="ml-2 text-xs text-gray-400 dark:text-gray-500">{entry.date}</span>
              </div>
              <span className={clsx('font-mono font-bold text-lg', i === 0 ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-700 dark:text-gray-300')}>
                {formatTime(entry.time)}
              </span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-6">
        Leaderboard stores locally. In the Pro version, compete globally! 🌍
      </p>
    </div>
  );
}
