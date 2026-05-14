'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';
import { useSkin } from '@/contexts/SkinContext';
import { useSoundToggle } from '@/hooks/useSound';
import {
  Sun, Moon, Contrast, Bomb, Calendar, BarChart2, Trophy, Zap,
  ShoppingBag, Users, Coins, BookOpen, User, Medal, Volume2, VolumeX,
} from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { href: '/', label: 'Play', icon: Bomb },
  { href: '/daily', label: 'Daily', icon: Calendar },
  { href: '/blitz', label: 'Blitz', icon: Zap },
  { href: '/multiplayer', label: 'Multi', icon: Users },
  { href: '/stats', label: 'Stats', icon: BarChart2 },
  { href: '/leaderboard', label: 'Top', icon: Trophy },
  { href: '/achievements', label: 'Awards', icon: Medal },
  { href: '/academy', label: 'Learn', icon: BookOpen },
];

const THEME_ICONS = {
  light: Moon,
  dark: Sun,
  'high-contrast': Contrast,
};
const THEME_LABELS = {
  light: 'Switch to dark',
  dark: 'Switch to high contrast',
  'high-contrast': 'Switch to light',
};

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { coins } = useSkin();
  const { soundOn, toggle: toggleSound } = useSoundToggle();

  const ThemeIcon = THEME_ICONS[theme];

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur border-b"
      style={{ background: 'color-mix(in srgb, var(--bg) 85%, transparent)', borderColor: 'var(--border)' }}
    >
      <div className="max-w-5xl mx-auto px-3 h-13 flex items-center justify-between gap-2">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-1.5 font-bold text-base shrink-0">
          <span className="text-xl">💣</span>
          <span className="hidden md:inline bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
            MindSweeper
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-0.5 overflow-x-auto">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                pathname === href
                  ? 'bg-[var(--card)] text-[var(--fg)] shadow-sm'
                  : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--card-hover)]',
              )}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{label}</span>
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Coins */}
          <Link
            href="/store"
            className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-yellow-600 dark:text-yellow-400 hover:bg-[var(--card-hover)] transition-colors"
            title="Go to store"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>{coins}</span>
          </Link>

          {/* Store */}
          <Link
            href="/store"
            className={clsx(
              'hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors',
              pathname === '/store'
                ? 'bg-[var(--card)] text-[var(--fg)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--card-hover)]',
            )}
            title="Skin Store"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </Link>

          {/* Profile */}
          <Link
            href="/profile"
            className={clsx(
              'hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors',
              pathname === '/profile'
                ? 'bg-[var(--card)] text-[var(--fg)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--card-hover)]',
            )}
            title="Profile"
          >
            <User className="w-3.5 h-3.5" />
          </Link>

          {/* Pro */}
          <Link
            href="/subscription"
            className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-purple-600 to-blue-500 text-white shadow-sm hover:shadow-md transition-shadow"
          >
            <Zap className="w-3 h-3" />
            Pro
          </Link>

          {/* Sound toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleSound}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--card-hover)] transition-colors"
            aria-label={soundOn ? 'Mute sounds' : 'Enable sounds'}
            title={soundOn ? 'Mute sounds' : 'Enable sounds'}
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-[var(--fg-muted)]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[var(--fg-muted)]" />
            )}
          </motion.button>

          {/* Theme toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--card-hover)] transition-colors"
            aria-label={THEME_LABELS[theme]}
            title={THEME_LABELS[theme]}
          >
            <ThemeIcon className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
