'use client';

import { motion } from 'framer-motion';
import { useRef } from 'react';
import { Cell as CellType } from '@/lib/game';
import { playClick, playFlag } from '@/lib/sound';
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
  isBestMove?: boolean;
  cellSize: number;
}

const NUMBER_COLORS: Record<number, string> = {
  1: 'text-blue-500',
  2: 'text-green-600',
  3: 'text-red-500',
  4: 'text-purple-700',
  5: 'text-red-800',
  6: 'text-teal-600',
  7: 'text-gray-900 dark:text-white',
  8: 'text-gray-500',
};

function probBg(prob: number): string {
  if (prob <= 0.01) return 'bg-green-400/40';
  if (prob < 0.25) return 'bg-yellow-300/30';
  if (prob < 0.6) return 'bg-orange-400/40';
  return 'bg-red-500/50';
}

export default function Cell({
  cell,
  onClick,
  onRightClick,
  onDoubleClick,
  isGameOver,
  showProbability,
  isSafe,
  isMineHint,
  isBestMove,
  cellSize,
}: CellProps) {
  const { state, isMine, neighborCount, probability, probabilityRange } = cell;

  const isRevealed = state === 'revealed';
  const isFlagged = state === 'flagged';
  const isQuestion = state === 'question';
  const isHidden = state === 'hidden';

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);

  const handleTouchStart = () => {
    didLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true;
      playFlag();
      onRightClick({ preventDefault: () => {} } as React.MouseEvent);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  };

  const handleClick = () => {
    if (didLongPress.current) return;
    if (!isRevealed) playClick();
    onClick();
  };

  const handleRightClick = (e: React.MouseEvent) => {
    playFlag();
    onRightClick(e);
  };

  const fontSize = cellSize >= 36 ? 'text-sm' : cellSize >= 28 ? 'text-xs' : 'text-[10px]';

  return (
    <motion.button
      className={clsx(
        'relative select-none border transition-colors focus:outline-none ms-num-glow',
        // Revealed
        isRevealed ? [
          'ms-cell-revealed',
          isMine && '!bg-[var(--skin-mine-color)] opacity-90',
        ] : [
          // Hidden
          'ms-cell-hidden',
          'hover:brightness-110',
          isSafe && 'ring-2 ring-inset ring-green-400',
          isMineHint && 'ring-2 ring-inset ring-red-500',
          isBestMove && !isSafe && !isMineHint && 'ring-2 ring-inset ring-blue-400',
        ],
        isGameOver && isFlagged && isMine && '!bg-green-600/50',
        'flex items-center justify-center',
      )}
      style={{ width: cellSize, height: cellSize }}
      onClick={handleClick}
      onContextMenu={handleRightClick}
      onDoubleClick={onDoubleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      whileTap={!isRevealed ? { scale: 0.88 } : {}}
    >
      {/* Probability overlay */}
      {showProbability && isHidden && probability !== undefined && (
        <div className={clsx('absolute inset-0', probBg(probability))} />
      )}

      {/* Content */}
      <span className={clsx('relative z-10 font-bold leading-none', fontSize)}>
        {isRevealed && isMine && <span style={{ color: 'var(--skin-mine-color)' }}>💣</span>}
        {isRevealed && !isMine && neighborCount > 0 && (
          <span className={clsx(NUMBER_COLORS[neighborCount] ?? 'text-gray-700', 'ms-num-glow')}>
            {neighborCount}
          </span>
        )}
        {isFlagged && <span style={{ color: 'var(--skin-flag-color)' }}>🚩</span>}
        {isQuestion && <span className="text-yellow-400 font-bold">?</span>}
      </span>

      {/* Probability percentage */}
      {showProbability && isHidden && probability !== undefined && probability > 0.01 && (
        <span className="absolute bottom-0 right-0 text-[7px] font-mono text-white/90 z-10 leading-none pr-0.5 pb-0.5 drop-shadow">
          {probabilityRange
            ? `${(probabilityRange.lower * 100).toFixed(0)}-${(probabilityRange.upper * 100).toFixed(0)}`
            : (probability * 100).toFixed(0)}
        </span>
      )}
    </motion.button>
  );
}
