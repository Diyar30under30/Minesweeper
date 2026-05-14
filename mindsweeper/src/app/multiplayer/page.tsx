'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Swords, Shield, Crown, Plus, Search, Copy, Check, Wifi, WifiOff } from 'lucide-react';
import { useMultiplayer } from '@/hooks/useMultiplayer';
import clsx from 'clsx';

const MOCK_ROOMS = [
  { id: 'rm_1a2b', host: 'AlmatyAce', mode: 'duel', difficulty: 'Beginner', players: 1, maxPlayers: 2 },
  { id: 'rm_3c4d', host: 'SweeperPro', mode: 'coop', difficulty: 'Intermediate', players: 2, maxPlayers: 4 },
  { id: 'rm_5e6f', host: 'TechNomad', mode: 'battle', difficulty: 'Expert', players: 3, maxPlayers: 8 },
];

const MODE_INFO = {
  duel: { label: 'Duel 1v1', icon: Swords, color: 'text-red-500', desc: 'Same field, fastest wins' },
  coop: { label: 'Co-op', icon: Shield, color: 'text-green-500', desc: 'Turn-based teamwork' },
  battle: { label: 'Battle Royale', icon: Crown, color: 'text-yellow-500', desc: '4–8 players, sector racing' },
};

type GameMode = 'duel' | 'coop' | 'battle';

export default function MultiplayerPage() {
  const [tab, setTab] = useState<'lobby' | 'create'>('lobby');
  const [selectedMode, setSelectedMode] = useState<GameMode>('duel');
  const [roomCode, setRoomCode] = useState('');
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
    setTimeout(() => setJoining(null), 500);
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Users className="w-6 h-6 text-blue-500" />
          Multiplayer
        </h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Challenge players around the world in real-time
        </p>
      </div>

      {/* Connection status banner */}
      <div className={clsx(
        'flex items-center gap-2 mb-4 p-3 rounded-xl border text-sm',
        multiplayer.isConnected
          ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
          : 'border-yellow-300 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300'
      )}>
        {multiplayer.isConnected ? <Wifi className="w-4 h-4 shrink-0" /> : <WifiOff className="w-4 h-4 shrink-0" />}
        <span>
          {multiplayer.isConnected
            ? `Connected to preview room ${multiplayer.room?.id}. Events mirror the Supabase Realtime room:{id} channel contract.`
            : 'Live multiplayer uses Supabase Realtime Presence and room:{id} broadcasts; this page runs in local preview mode.'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {(['lobby', 'create'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-semibold border transition-colors capitalize',
              tab === t
                ? 'bg-blue-600 text-white border-transparent'
                : 'border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--card-hover)]'
            )}
          >
            {t === 'lobby' ? '🏟 Lobby' : '+ Create Room'}
          </button>
        ))}
      </div>

      {tab === 'lobby' && (
        <div className="space-y-3">
          {/* Quick search */}
          <div className="flex gap-2">
            <input
              placeholder="Room code..."
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--fg)] text-sm focus:outline-none focus:border-blue-400"
            />
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              <Search className="w-4 h-4" /> Join
            </button>
          </div>

          {/* Open rooms */}
          <p className="text-xs text-[var(--fg-muted)] font-semibold uppercase tracking-wide">Open Rooms</p>
          {MOCK_ROOMS.map(room => {
            const mode = MODE_INFO[room.mode as GameMode];
            const Icon = mode.icon;
            return (
              <div
                key={room.id}
                className="flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon className={clsx('w-5 h-5', mode.color)} />
                  <div>
                    <p className="font-semibold text-sm text-[var(--fg)]">{room.host}&apos;s room</p>
                    <p className="text-xs text-[var(--fg-muted)]">
                      {mode.label} · {room.difficulty} · {room.players}/{room.maxPlayers} players
                    </p>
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
              </div>
            );
          })}
        </div>
      )}

      {tab === 'create' && (
        <div className="space-y-5">
          {/* Mode selection */}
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
                        : 'border-[var(--border)] hover:border-blue-300'
                    )}
                  >
                    <Icon className={clsx('w-6 h-6', info.color)} />
                    <span className="text-sm font-semibold text-[var(--fg)]">{info.label}</span>
                    <span className="text-xs text-[var(--fg-muted)]">{info.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Create button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleCreate}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-base flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create Room
          </motion.button>

          {/* Room code */}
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
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-mono font-bold text-green-800 dark:text-green-200 tracking-widest">
                    {roomCode}
                  </span>
                  <button onClick={handleCopy} className="p-2 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 text-green-600">
                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                  Waiting for {selectedMode === 'duel' ? '1 more player' : 'players to join'}...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Elo leaderboard teaser */}
      <div className="mt-8 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <p className="text-sm font-semibold text-[var(--fg)] mb-3">🏆 Duel Rankings (Elo)</p>
        {[
          { rank: 1, name: 'AlmatyAce', elo: 1842 },
          { rank: 2, name: 'SweeperPro', elo: 1765 },
          { rank: 3, name: 'SteppeSniper', elo: 1701 },
        ].map(entry => (
          <div key={entry.rank} className="flex items-center justify-between py-1.5 text-sm">
            <div className="flex items-center gap-3">
              <span className="text-[var(--fg-muted)] w-5 text-right">{entry.rank}</span>
              <span className="font-medium text-[var(--fg)]">{entry.name}</span>
            </div>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{entry.elo}</span>
          </div>
        ))}
      </div>

      {multiplayer.events.length > 0 && (
        <div className="mt-5 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)] mb-2">Realtime event log</p>
          <div className="space-y-1 text-xs font-mono text-[var(--fg-muted)]">
            {multiplayer.events.slice(-5).map(event => (
              <div key={`${event.type}-${event.sentAt}`}>
                {event.type} · room:{event.roomId} · {new Date(event.sentAt).toLocaleTimeString()}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
