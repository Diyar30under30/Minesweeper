'use client';

import { useEffect, useState } from 'react';
import { ACHIEVEMENTS, Achievement, getUnlockedAchievements, UnlockedAchievement } from '@/lib/achievements';
import { Medal } from 'lucide-react';
import clsx from 'clsx';

const CATEGORY_LABELS: Record<string, string> = {
  wins: 'Victories',
  speed: 'Speed Runs',
  skill: 'Skill',
  streak: 'Streaks',
  daily: 'Daily',
  special: 'Special',
};

const CATEGORY_ORDER = ['wins', 'speed', 'skill', 'streak', 'daily', 'special'];

export default function AchievementsPage() {
  const [unlocked, setUnlocked] = useState<UnlockedAchievement[]>([]);

  useEffect(() => {
    queueMicrotask(() => setUnlocked(getUnlockedAchievements()));
  }, []);

  const unlockedIds = new Set(unlocked.map(u => u.id));
  const totalCoinsEarned = unlocked.reduce((sum, u) => sum + u.coinsAwarded, 0);
  const byCategory = CATEGORY_ORDER.reduce<Record<string, Achievement[]>>((acc, cat) => {
    acc[cat] = ACHIEVEMENTS.filter(a => a.category === cat);
    return acc;
  }, {});

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Medal className="w-6 h-6 text-yellow-500" />
          <h1 className="text-2xl font-bold">Achievements</h1>
        </div>
        <div className="text-right">
          <p className="text-sm text-[var(--fg-muted)]">
            <span className="font-bold text-[var(--fg)]">{unlocked.length}</span> / {ACHIEVEMENTS.length} unlocked
          </p>
          <p className="text-xs text-yellow-500">+{totalCoinsEarned} coins earned</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-600 to-blue-500 rounded-full transition-all"
          style={{ width: `${(unlocked.length / ACHIEVEMENTS.length) * 100}%` }}
        />
      </div>

      {CATEGORY_ORDER.map(cat => (
        <div key={cat} className="mb-6">
          <h2 className="text-sm font-semibold text-[var(--fg-muted)] uppercase tracking-wider mb-2">
            {CATEGORY_LABELS[cat]}
          </h2>
          <div className="space-y-2">
            {byCategory[cat].map(ach => {
              const isUnlocked = unlockedIds.has(ach.id);
              const record = unlocked.find(u => u.id === ach.id);
              return (
                <div
                  key={ach.id}
                  className={clsx(
                    'flex items-center gap-3 p-3 rounded-xl border transition-all',
                    isUnlocked
                      ? 'border-yellow-300 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-900/20'
                      : 'border-[var(--border)] bg-[var(--card)] opacity-50'
                  )}
                >
                  <span className={clsx('text-2xl shrink-0', !isUnlocked && 'grayscale')}>{ach.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[var(--fg)]">{ach.name}</p>
                    <p className="text-xs text-[var(--fg-muted)] truncate">{ach.description}</p>
                    {isUnlocked && record && (
                      <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">
                        Unlocked {formatDate(record.unlockedAt)} · +{ach.rewardCoins} coins
                      </p>
                    )}
                  </div>
                  {!isUnlocked && (
                    <span className="text-xs text-[var(--fg-muted)] shrink-0">+{ach.rewardCoins} 🪙</span>
                  )}
                  {isUnlocked && (
                    <span className="text-yellow-500 shrink-0">✓</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
