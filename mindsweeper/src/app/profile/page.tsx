'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSkin } from '@/contexts/SkinContext';
import { useTheme } from '@/components/ui/ThemeProvider';
import { User, Coins, Palette, Globe, Sun, Moon, Contrast, Trash2, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { SKINS } from '@/lib/skins';

export default function ProfilePage() {
  const { coins, equippedSkinId, ownedSkinIds, equipSkin } = useSkin();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('ms_display_name') ?? '' : ''
  );
  const [city, setCity] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('ms_city') ?? '' : ''
  );
  const [saved, setSaved] = useState(false);

  function handleSave() {
    localStorage.setItem('ms_display_name', name);
    localStorage.setItem('ms_city', city);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleReset() {
    if (!confirm('Reset all stats and coins? This cannot be undone.')) return;
    ['ms_coins', 'ms_skin', 'ms_owned_skins', 'ms_theme', 'ms_display_name', 'ms_city', 'mindsweeper_stats'].forEach(k => localStorage.removeItem(k));
    window.location.reload();
  }

  const THEMES = [
    { id: 'light' as const, label: 'Light', icon: Sun },
    { id: 'dark' as const, label: 'Dark', icon: Moon },
    { id: 'high-contrast' as const, label: 'High Contrast', icon: Contrast },
  ];

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <User className="w-6 h-6 text-purple-500" />
          Profile
        </h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">Your identity and preferences</p>
      </div>

      {/* Avatar / Name */}
      <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-4">
        <h2 className="font-semibold text-[var(--fg)]">Display Info</h2>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold">
            {name ? name[0].toUpperCase() : '?'}
          </div>
          <div className="flex-1 space-y-2">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Display name"
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--fg)] text-sm focus:outline-none focus:border-purple-400"
            />
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--fg-muted)]" />
              <input
                value={city}
                onChange={e => setCity(e.target.value)}
                placeholder="City (for leaderboard)"
                className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--fg)] text-sm focus:outline-none focus:border-purple-400"
              />
            </div>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm"
        >
          {saved ? '✓ Saved' : 'Save Changes'}
        </motion.button>
      </div>

      {/* Coins */}
      <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-500" />
            <span className="font-semibold text-[var(--fg)]">Coins</span>
          </div>
          <span className="text-xl font-bold text-yellow-600 dark:text-yellow-400">{coins}</span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] mt-2">
          Earned from games. Win Expert (+100), Daily (+150). Spend in the Store.
        </p>
      </div>

      {/* Theme */}
      <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-3">
        <h2 className="font-semibold text-[var(--fg)] flex items-center gap-2">
          <Palette className="w-4 h-4" /> Theme
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={clsx(
                  'flex flex-col items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all',
                  theme === t.id
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                    : 'border-[var(--border)] hover:border-purple-300 text-[var(--fg-muted)]'
                )}
              >
                <Icon className="w-5 h-5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Owned skins */}
      <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-3">
        <h2 className="font-semibold text-[var(--fg)] flex items-center gap-2">
          <Palette className="w-4 h-4" /> My Skins
        </h2>
        <div className="space-y-2">
          {SKINS.filter(s => ownedSkinIds.includes(s.id)).map(skin => (
            <div key={skin.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg border border-[var(--border)]"
                  style={{ background: skin.previewColors.cell }}
                />
                <span className="text-sm text-[var(--fg)]">{skin.name}</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => equipSkin(skin.id)}
                className={clsx(
                  'text-xs px-3 py-1 rounded-full border transition-colors',
                  equippedSkinId === skin.id
                    ? 'bg-purple-600 text-white border-transparent'
                    : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-purple-400'
                )}
              >
                {equippedSkinId === skin.id ? '✓ Equipped' : 'Equip'}
              </motion.button>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="p-5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/20 space-y-3">
        <h2 className="font-semibold text-red-700 dark:text-red-300">Danger Zone</h2>
        <p className="text-sm text-red-600 dark:text-red-400">
          Reset all local data including stats, coins, and skins.
        </p>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-400 text-red-600 dark:text-red-400 text-sm font-semibold hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Reset All Data
        </button>
      </div>
    </div>
  );
}
