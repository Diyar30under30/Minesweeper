'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Swords, Shield, Crown, Plus, Search, Copy, Check,
  Wifi, WifiOff, MessageCircle, UserPlus, Star,
} from 'lucide-react';
import { useMultiplayer } from '@/hooks/useMultiplayer';
import clsx from 'clsx';

const MOCK_ROOMS = [
  { id: 'rm_1a2b', host: 'AlmatyAce', mode: 'duel', difficulty: 'Beginner', players: 1, maxPlayers: 2, elo: 1842 },
  { id: 'rm_3c4d', host: 'SweeperPro', mode: 'coop', difficulty: 'Intermediate', players: 2, maxPlayers: 4, elo: 1765 },
  { id: 'rm_5e6f', host: 'TechNomad', mode: 'battle', difficulty: 'Expert', players: 3, maxPlayers: 8, elo: 1701 },
  { id: 'rm_7g8h', host: 'MindMaster', mode: 'duel', difficulty: 'Intermediate', players: 1, maxPlayers: 2, elo: 1650 },
];

const MOCK_CLANS = [
  { name: 'Steppe Snipers', members: 18, wins: 342, rank: 1, tag: 'SS' },
  { name: 'Almaty Aces', members: 15, wins: 281, rank: 2, tag: 'AA' },
  { name: 'Tech Nomads', members: 12, wins: 204, rank: 3, tag: 'TN' },
];

const LEADERBOARD = [
  { rank: 1, name: 'AlmatyAce', elo: 1842, wins: 156 },
  { rank: 2, name: 'SweeperPro', elo: 1765, wins: 134 },
  { rank: 3, name: 'SteppeSniper', elo: 1701, wins: 119 },
  { rank: 4, name: 'MindMaster', elo: 1650, wins: 98 },
  { rank: 5, name: 'QazaqGamer', elo: 1588, wins: 87 },
];

const MODE_INFO = {
  duel: { label: 'Duel 1v1', icon: Swords, color: 'text-red-500', desc: 'Same field, fastest clear wins', players: '2' },
  coop: { label: 'Co-op', icon: Shield, color: 'text-green-500', desc: 'Turn-based teamwork, shared board', players: '2–4' },
  battle: { label: 'Battle Royale', icon: Crown, color: 'text-yellow-500', desc: '4–8 players, sector racing', players: '4–8' },
};

type GameMode = 'duel' | 'coop' | 'battle';
type Tab = 'lobby' | 'create' | 'clans' | 'rankings';

export default function MultiplayerPage() {
  const [tab, setTab] = useState<Tab>('lobby');
  const [selectedMode, setSelectedMode] = useState<GameMode>('duel');
  const [roomCode, setRoomCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);
  const multiplayer = useMultiplayer('local-preview-player');

  function handleCreate() {
    const code = multiplayer.createRoom(selectedMode);
    setRoomCode(code);
  }

  function handleCopy() {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleJoin(id: string) {
    setJoining(id);
    multiplayer.joinRoom(id);
    setTimeout(() => setJoining(null), 600);
  }

  function handleJoinCode() {
    if (!joinCode.trim()) return;
    handleJoin(joinCode.trim().toUpperCase());
    setJoinCode('');
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: 'lobby', label: '🏟 Lobby' },
    { key: 'create', label: '+ Create' },
    { key: 'clans', label: '⚔️ Clans' },
    { key: 'rankings', label: '🏆 Rankings' },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Users className="w-6 h-6 text-blue-500" />
          Multiplayer
        </h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Challenge players around the world in real-time
        </p>
      </div>

      {/* Connection banner */}
      <div className={clsx(
        'flex items-center gap-2 mb-4 p-3 rounded-xl border text-xs',
        multiplayer.isConnected
          ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
          : 'border-yellow-300 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300',
      )}>
        {multiplayer.isConnected ? <Wifi className="w-3.5 h-3.5 shrink-0" /> : <WifiOff className="w-3.5 h-3.5 shrink-0" />}
        <span>
          {multiplayer.isConnected
            ? `In preview room ${multiplayer.room?.id}. Production uses Supabase Realtime channel room:{id}.`
            : 'Preview mode — add NEXT_PUBLIC_SUPABASE_URL to .env.local for live multiplayer.'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 flex-wrap">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
              tab === t.key
                ? 'bg-blue-600 text-white border-transparent'
                : 'border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--card-hover)]',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── LOBBY ── */}
      {tab === 'lobby' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleJoinCode()}
              placeholder="Enter room code..."
              maxLength={8}
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--fg)] text-sm focus:outline-none focus:border-blue-400 font-mono"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleJoinCode}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold"
            >
              <Search className="w-4 h-4" /> Join
            </motion.button>
          </div>

          <p className="text-xs text-[var(--fg-muted)] font-semibold uppercase tracking-wide pt-1">Open Rooms</p>
          {MOCK_ROOMS.map(room => {
            const mode = MODE_INFO[room.mode as GameMode];
            const Icon = mode.icon;
            return (
              <motion.div
                key={room.id}
                whileHover={{ scale: 1.01 }}
                className="flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center', 'bg-[var(--bg-secondary)]')}>
                    <Icon className={clsx('w-5 h-5', mode.color)} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[var(--fg)]">{room.host}&apos;s room</p>
                    <p className="text-xs text-[var(--fg-muted)]">
                      {mode.label} · {room.difficulty} · {room.players}/{room.maxPlayers} players
                    </p>
                    <p className="text-xs text-blue-500 dark:text-blue-400">Elo {room.elo}</p>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleJoin(room.id)}
                  disabled={joining === room.id}
                  className="px-4 py-1.5 rounded-full text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
                >
                  {joining === room.id ? '...' : 'Join'}
                </motion.button>
              </motion.div>
            );
          })}

          {/* Event log */}
          {multiplayer.events.length > 0 && (
            <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)] mb-1.5">Live Events</p>
              <div className="space-y-0.5 text-xs font-mono text-[var(--fg-muted)]">
                {multiplayer.events.slice(-5).map(event => (
                  <div key={`${event.type}-${event.sentAt}`}>
                    <span className="text-blue-400">{event.type}</span> · room:{event.roomId} · {new Date(event.sentAt).toLocaleTimeString()}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── CREATE ── */}
      {tab === 'create' && (
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-[var(--fg)] mb-2">Game Mode</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(Object.entries(MODE_INFO) as [GameMode, typeof MODE_INFO[GameMode]][]).map(([key, info]) => {
                const Icon = info.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedMode(key)}
                    className={clsx(
                      'flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all',
                      selectedMode === key
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-[var(--border)] hover:border-blue-300',
                    )}
                  >
                    <Icon className={clsx('w-6 h-6', info.color)} />
                    <span className="text-sm font-semibold text-[var(--fg)]">{info.label}</span>
                    <span className="text-xs text-[var(--fg-muted)]">{info.desc}</span>
                    <span className="text-xs text-[var(--fg-muted)]">{info.players} players</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleCreate}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-base flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create Room
          </motion.button>

          <AnimatePresence>
            {roomCode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20"
              >
                <p className="text-sm text-green-700 dark:text-green-300 font-semibold mb-2">
                  Room created! Share this code:
                </p>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl font-mono font-bold text-green-800 dark:text-green-200 tracking-widest">
                    {roomCode}
                  </span>
                  <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 text-green-600">
                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-green-600 dark:text-green-400">
                  Mode: {MODE_INFO[selectedMode].label} · Supabase channel: room:{roomCode}
                </p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Waiting for {selectedMode === 'duel' ? '1 more player' : 'players to join'}...
                </p>

                {/* Chat mock */}
                <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>In-game chat available once players join</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* How it works */}
          <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
            <p className="text-xs font-semibold text-[var(--fg)] mb-2">How Multiplayer Works</p>
            <ul className="space-y-1.5 text-xs text-[var(--fg-muted)]">
              <li>• <strong className="text-[var(--fg)]">Duel:</strong> Same seeded board, first to clear wins. Elo changes: +30 / −20</li>
              <li>• <strong className="text-[var(--fg)]">Co-op:</strong> Take turns revealing cells on a shared board. Lose together, win together</li>
              <li>• <strong className="text-[var(--fg)]">Battle Royale:</strong> 20×20 board, 60 mines — race for sectors. Last safe player wins</li>
            </ul>
          </div>
        </div>
      )}

      {/* ── CLANS ── */}
      {tab === 'clans' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--fg)]">Weekly Clan Rankings</p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--fg-muted)] hover:bg-[var(--card-hover)]"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Create Clan
            </motion.button>
          </div>

          {MOCK_CLANS.map(clan => (
            <div
              key={clan.name}
              className={clsx(
                'flex items-center justify-between p-4 rounded-xl border bg-[var(--card)]',
                clan.rank === 1 ? 'border-yellow-400 dark:border-yellow-600' : 'border-[var(--border)]',
              )}
            >
              <div className="flex items-center gap-3">
                <div className={clsx(
                  'w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold',
                  clan.rank === 1 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' : 'bg-[var(--bg-secondary)] text-[var(--fg)]',
                )}>
                  [{clan.tag}]
                </div>
                <div>
                  <p className="font-semibold text-sm text-[var(--fg)] flex items-center gap-1">
                    {clan.rank === 1 && <Star className="w-3 h-3 text-yellow-500" />}
                    {clan.name}
                  </p>
                  <p className="text-xs text-[var(--fg-muted)]">
                    {clan.members}/20 members · {clan.wins} wins this week
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold font-mono text-[var(--fg)]">#{clan.rank}</p>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className="text-xs text-blue-500 hover:text-blue-600 font-semibold"
                >
                  Apply
                </motion.button>
              </div>
            </div>
          ))}

          <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--fg-muted)]">
            <p className="font-semibold text-[var(--fg)] mb-1">About Clans</p>
            <ul className="space-y-1">
              <li>• Up to 20 members per clan</li>
              <li>• Weekly leaderboard resets every Monday 00:00 UTC</li>
              <li>• Top 3 clans earn exclusive seasonal skins</li>
              <li>• Clan chat available to all members (requires Pro)</li>
            </ul>
          </div>
        </div>
      )}

      {/* ── RANKINGS ── */}
      {tab === 'rankings' && (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-[var(--fg)]">Global Duel Rankings (Elo)</p>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
            {LEADERBOARD.map((entry, i) => (
              <div
                key={entry.rank}
                className={clsx(
                  'flex items-center gap-3 px-4 py-3 text-sm',
                  i < LEADERBOARD.length - 1 && 'border-b border-[var(--border)]',
                  entry.rank === 1 && 'bg-yellow-50 dark:bg-yellow-900/10',
                )}
              >
                <span className={clsx(
                  'w-8 text-center font-bold',
                  entry.rank === 1 ? 'text-yellow-500 text-lg' : entry.rank === 2 ? 'text-gray-400' : entry.rank === 3 ? 'text-amber-600' : 'text-[var(--fg-muted)]',
                )}>
                  {entry.rank === 1 ? '🏆' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank}
                </span>
                <span className="flex-1 font-medium text-[var(--fg)]">{entry.name}</span>
                <div className="text-right">
                  <p className="font-mono font-bold text-blue-600 dark:text-blue-400">{entry.elo}</p>
                  <p className="text-xs text-[var(--fg-muted)]">{entry.wins} wins</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-center">
              <p className="text-2xl font-bold text-[var(--fg)]">+30</p>
              <p className="text-[var(--fg-muted)]">Elo on win</p>
            </div>
            <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-center">
              <p className="text-2xl font-bold text-[var(--fg)]">−20</p>
              <p className="text-[var(--fg-muted)]">Elo on loss</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
