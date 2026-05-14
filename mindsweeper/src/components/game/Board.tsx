'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import Cell from './Cell';
import clsx from 'clsx';

const MIN_CELL = 22;
const MAX_CELL = 42;

export default function Board() {
  const { board, status, aiMode, aiResult, handleCellClick, handleCellRightClick, handleCellDoubleClick } = useGameStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(32);

  useEffect(() => {
    const updateCellSize = () => {
      if (!containerRef.current || !board.length) return;
      const containerWidth = containerRef.current.clientWidth - 16;
      const cols = board[0].length;
      const rows = board.length;
      const byWidth = Math.floor(containerWidth / cols);
      // Also consider height
      const containerHeight = window.innerHeight * 0.55;
      const byHeight = Math.floor(containerHeight / rows);
      const size = Math.min(byWidth, byHeight, MAX_CELL);
      setCellSize(Math.max(size, MIN_CELL));
    };
    updateCellSize();
    window.addEventListener('resize', updateCellSize);
    return () => window.removeEventListener('resize', updateCellSize);
  }, [board]);

  const safeCellSet = new Set(
    (aiResult?.safeCells ?? []).map(([r, c]) => `${r},${c}`)
  );
  const mineCellSet = new Set(
    (aiResult?.mineCells ?? []).map(([r, c]) => `${r},${c}`)
  );

  const isGameOver = status === 'won' || status === 'lost';

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div
        className={clsx(
          'inline-block border-2 rounded-sm',
          status === 'won' && 'border-green-500 shadow-lg shadow-green-500/20',
          status === 'lost' && 'border-red-500 shadow-lg shadow-red-500/20',
          status !== 'won' && status !== 'lost' && 'border-gray-400 dark:border-gray-500'
        )}
      >
        {board.map((row, r) => (
          <div key={r} className="flex">
            {row.map((cell, c) => (
              <Cell
                key={`${r}-${c}`}
                cell={aiMode && aiResult ? { ...cell, probability: aiResult.board[r][c].probability } : cell}
                onClick={() => handleCellClick(r, c)}
                onRightClick={(e) => { e.preventDefault(); handleCellRightClick(r, c); }}
                onDoubleClick={() => handleCellDoubleClick(r, c)}
                isGameOver={isGameOver}
                showProbability={aiMode}
                isSafe={aiMode && safeCellSet.has(`${r},${c}`)}
                isMineHint={aiMode && mineCellSet.has(`${r},${c}`)}
                cellSize={cellSize}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
