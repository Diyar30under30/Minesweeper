'use client';

import { motion } from 'framer-motion';
import { useRef } from 'react';
import { Cell as CellType } from '@/lib/game';
import clsx from 'clsx';

interface CellProps {
  cell: CellType;
  onClick: () => void;
  onRightClick: (e: React.MouseEvent) => void;
  onDoubleClick: () => void;
  isGameOver: boolean;
  showProbability: boolean;
  isSafe?: boolean;
  isMineHint?: boolean;
  cellSize: number;
}

const NUMBER_COLORS: Record<number, string> = {
  1: 'text-blue-500 dark:text-blue-400',
  2: 'text-green-600 dark:text-green-400',
  3: 'text-red-500 dark:text-red-400',
  4: 'text-purple-700 dark:text-purple-400',
  5: 'text-red-800 dark:text-red-600',
  6: 'text-teal-600 dark:text-teal-400',
  7: 'text-black dark:text-white',
  8: 'text-gray-600 dark:text-gray-400',
};

export default function Cell({
  cell,
  onClick,
  onRightClick,
  onDoubleClick,
  isGameOver,
  showProbability,
  isSafe,
  isMineHint,
  cellSize,
}: CellProps) {
  const { state, isMine, neighborCount, probability } = cell;

  const isRevealed = state === 'revealed';
  const isFlagged = state === 'flagged';
  const isQuestion = state === 'question';
  const isHidden = state === 'hidden';

  // Long-press for mobile flagging
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);

  const handleTouchStart = () => {
    didLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true;
      onRightClick({ preventDefault: () => {} } as React.MouseEvent);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  };

  const handleClick = () => {
    if (didLongPress.current) return;
    onClick();
  };

  const probColor = (prob: number) => {
    if (prob === 0) return 'bg-green-400/30 dark:bg-green-500/30';
    if (prob < 0.2) return 'bg-yellow-300/20 dark:bg-yellow-400/20';
    if (prob < 0.5) return 'bg-orange-400/30 dark:bg-orange-500/30';
    return 'bg-red-500/40 dark:bg-red-600/40';
  };

  const fontSize = cellSize >= 36 ? 'text-sm' : cellSize >= 28 ? 'text-xs' : 'text-[10px]';

  return (
    <motion.button
      className={clsx(
        'relative select-none border transition-colors focus:outline-none',
        'border-gray-300 dark:border-gray-600',
        // Base state
        isRevealed
          ? clsx(
              'bg-gray-100 dark:bg-gray-700',
              isMine && 'bg-red-200 dark:bg-red-900'
            )
          : clsx(
              'bg-gray-300 dark:bg-gray-500 hover:bg-gray-250 dark:hover:bg-gray-450',
              isSafe && 'ring-2 ring-inset ring-green-400 dark:ring-green-500',
              isMineHint && 'ring-2 ring-inset ring-red-400 dark:ring-red-500'
            ),
        isGameOver && !isRevealed && isFlagged && isMine && 'bg-green-200 dark:bg-green-900',
        isGameOver && isRevealed && isMine && 'bg-red-200 dark:bg-red-900',
        'flex items-center justify-center',
      )}
      style={{ width: cellSize, height: cellSize }}
      onClick={handleClick}
      onContextMenu={onRightClick}
      onDoubleClick={onDoubleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      whileTap={!isRevealed ? { scale: 0.9 } : {}}
    >
      {/* Probability overlay */}
      {showProbability && isHidden && probability !== undefined && (
        <div className={clsx('absolute inset-0 rounded-sm', probColor(probability))} />
      )}

      {/* Content */}
      <span className={clsx('relative z-10 font-bold', fontSize)}>
        {isRevealed && isMine && '💣'}
        {isRevealed && !isMine && neighborCount > 0 && (
          <span className={NUMBER_COLORS[neighborCount] ?? 'text-gray-800 dark:text-gray-200'}>
            {neighborCount}
          </span>
        )}
        {isFlagged && '🚩'}
        {isQuestion && (
          <span className="text-yellow-500 dark:text-yellow-400 font-bold">?</span>
        )}
      </span>

      {/* Probability number */}
      {showProbability && isHidden && probability !== undefined && probability > 0 && (
        <span className="absolute bottom-0 right-0 text-[8px] font-mono text-gray-600 dark:text-gray-300 z-10 leading-none pr-0.5 pb-0.5">
          {(probability * 100).toFixed(0)}%
        </span>
      )}
    </motion.button>
  );
}
