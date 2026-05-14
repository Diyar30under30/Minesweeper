'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import Board from './Board';
import GameHeader from './GameHeader';
import Controls from './Controls';
import AICoach from './AICoach';
import GameOverModal from './GameOverModal';

export default function GamePage() {
  const { newGame } = useGameStore();

  useEffect(() => {
    newGame('beginner');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="mb-4 text-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent">
            MindSweeper
          </h1>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Train your probability thinking
          </p>
        </div>

        <div className="rounded-xl shadow-lg border border-[var(--border)] bg-[var(--card)] p-4">
          <GameHeader />
          <Board />
          <Controls />
          <AICoach />
          <GameOverModal />
        </div>

        <p className="text-xs text-center text-[var(--fg-muted)] mt-3">
          Left click to reveal · Right click / long tap to flag · Double click to chord reveal
        </p>
      </div>
    </div>
  );
}
