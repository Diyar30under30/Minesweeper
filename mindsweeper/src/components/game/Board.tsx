'use client';

import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import Cell from './Cell';
import clsx from 'clsx';

const MIN_CELL = 22;
const MAX_CELL = 42;

export default function Board() {
  const {
    board, status, aiMode, aiCoachMode, aiResult,
    handleCellClick, handleCellRightClick, handleCellDoubleClick,
  } = useGameStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(32);

  useEffect(() => {
    const update = () => {
      if (!containerRef.current || !board.length) return;
      const cols = board[0].length;
      const rows = board.length;
      const w = containerRef.current.clientWidth - 20;
      const h = window.innerHeight * 0.55;
      const size = Math.min(Math.floor(w / cols), Math.floor(h / rows), MAX_CELL);
      setCellSize(Math.max(size, MIN_CELL));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [board]);

  const safeCellSet = new Set((aiResult?.safeCells ?? []).map(([r, c]) => `${r},${c}`));
  const mineCellSet = new Set((aiResult?.mineCells ?? []).map(([r, c]) => `${r},${c}`));
  const bestMoveKey = aiResult?.bestMove ? `${aiResult.bestMove[0]},${aiResult.bestMove[1]}` : null;

  const showProbability = aiMode && aiCoachMode === 'advanced';
  const showHints = aiMode && aiCoachMode === 'beginner';
  const isGameOver = status === 'won' || status === 'lost';

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div
        className={clsx(
          'ms-board inline-block',
          status === 'won' && '!border-green-500 shadow-lg shadow-green-500/20',
          status === 'lost' && '!border-red-500 shadow-lg shadow-red-500/20',
        )}
      >
        {board.map((row, r) => (
          <div key={r} className="flex">
            {row.map((cell, c) => (
              <Cell
                key={`${r}-${c}`}
                cell={
                  aiMode && aiResult
                    ? { ...cell, probability: aiResult.board[r][c].probability }
                    : cell
                }
                onClick={() => handleCellClick(r, c)}
                onRightClick={(e) => { e.preventDefault(); handleCellRightClick(r, c); }}
                onDoubleClick={() => handleCellDoubleClick(r, c)}
                isGameOver={isGameOver}
                showProbability={showProbability}
                isSafe={showHints && safeCellSet.has(`${r},${c}`)}
                isMineHint={showHints && mineCellSet.has(`${r},${c}`)}
                isBestMove={showHints && bestMoveKey === `${r},${c}` && !safeCellSet.has(`${r},${c}`)}
                cellSize={cellSize}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
