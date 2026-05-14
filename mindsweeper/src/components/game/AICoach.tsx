'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { Brain, ChevronDown, ChevronUp, BookOpen, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

const MODE_LABELS = { beginner: 'Beginner', advanced: 'Advanced', expert: 'Expert', off: 'Off' } as const;
const MODE_DESC = {
  beginner: 'Best cell highlighted',
  advanced: 'All probabilities shown',
  expert: 'Post-game analysis only',
  off: 'AI disabled',
};

const HINT_DELAY_MS = 12000; // 12 s idle before proactive hint

export default function AICoach() {
  const { aiMode, aiCoachMode, aiResult, status, setAiCoachMode, board } = useGameStore();
  const [expanded, setExpanded] = useState(true);
  const [proactiveHint, setProactiveHint] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const lastInteractionRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset idle timer on board change
  useEffect(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    lastInteractionRef.current = Date.now();

    const resetFrame = window.requestAnimationFrame(() => setProactiveHint(null));

    if (status === 'playing') {
      idleTimerRef.current = setTimeout(() => {
        if (aiMode && aiResult?.hint) {
          setProactiveHint(aiResult.hint);
        }
      }, HINT_DELAY_MS);
    }

    return () => {
      window.cancelAnimationFrame(resetFrame);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, status]);

  if (!aiMode || status === 'idle') return null;

  const isExpertPostGame = aiCoachMode === 'expert' && (status === 'won' || status === 'lost');
  const showLive = aiCoachMode !== 'expert' && status === 'playing' && aiResult;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className={clsx(
          'mt-3 rounded-xl border overflow-hidden',
          'bg-purple-50 dark:bg-purple-950/40',
          'border-purple-200 dark:border-purple-800'
        )}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-3 py-2 cursor-pointer select-none"
          onClick={() => setExpanded(e => !e)}
        >
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-purple-500" />
            <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
              AI Coach
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400">
              {MODE_LABELS[aiCoachMode]}
            </span>
          </div>
          {expanded ? <ChevronUp className="w-3.5 h-3.5 text-purple-400" /> : <ChevronDown className="w-3.5 h-3.5 text-purple-400" />}
        </div>

        {expanded && (
          <div className="px-3 pb-3 space-y-2">
            {/* Mode selector */}
            <div className="flex gap-1 flex-wrap">
              {(['beginner', 'advanced', 'expert'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setAiCoachMode(m)}
                  className={clsx(
                    'text-xs px-2 py-0.5 rounded-full border transition-colors',
                    aiCoachMode === m
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'border-purple-300 dark:border-purple-700 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900'
                  )}
                >
                  {MODE_LABELS[m]}
                </button>
              ))}
            </div>
            <p className="text-xs text-purple-500 dark:text-purple-400 italic">{MODE_DESC[aiCoachMode]}</p>

            {/* Live analysis */}
            {showLive && (
              <div className="space-y-1.5">
                <p className="text-sm text-purple-800 dark:text-purple-200 font-medium">
                  {aiResult!.hint}
                </p>

                {/* Explanation toggle */}
                <button
                  onClick={() => setShowExplanation(e => !e)}
                  className="flex items-center gap-1 text-xs text-purple-500 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-200 transition-colors"
                >
                  <BookOpen className="w-3 h-3" />
                  {showExplanation ? 'Hide explanation' : 'Why?'}
                </button>

                {showExplanation && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="text-xs text-purple-700 dark:text-purple-300 bg-purple-100/50 dark:bg-purple-900/30 rounded p-2"
                  >
                    {aiResult!.explanation}
                  </motion.p>
                )}

                {/* Stats row */}
                <div className="flex gap-3 text-xs text-purple-600 dark:text-purple-400 pt-1 flex-wrap">
                  <span>
                    <span className="font-bold text-green-600 dark:text-green-400">{aiResult!.safeCells.length}</span> safe
                  </span>
                  <span>
                    <span className="font-bold text-red-500 dark:text-red-400">{aiResult!.mineCells.length}</span> certain mines
                  </span>
                  <span>
                    <span className="font-bold text-yellow-600 dark:text-yellow-400">
                      {(aiResult!.confidence * 100).toFixed(0)}%
                    </span> confidence
                  </span>
                  <span>
                    <span className="font-bold text-purple-600 dark:text-purple-300">
                      {aiResult!.analysisMethod === 'monte-carlo' ? `${aiResult!.simulationsRun} MC` : aiResult!.analysisMethod}
                    </span> method
                  </span>
                </div>

                {/* Probability legend */}
                {aiCoachMode === 'advanced' && (
                  <div className="mt-1 flex gap-2 text-xs flex-wrap">
                    {[
                      { color: 'bg-green-400/60', label: '0%' },
                      { color: 'bg-yellow-300/60', label: '<25%' },
                      { color: 'bg-orange-400/60', label: '<60%' },
                      { color: 'bg-red-500/60', label: '>60%' },
                    ].map(({ color, label }) => (
                      <span key={label} className="flex items-center gap-1">
                        <span className={clsx('w-3 h-3 rounded-sm inline-block', color)} />
                        {label}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Expert post-game analysis */}
            {isExpertPostGame && aiResult && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">Post-game Analysis</p>
                <p className="text-sm text-purple-800 dark:text-purple-200">{aiResult.hint}</p>
                {aiResult.explanation && (
                  <p className="text-xs text-purple-600 dark:text-purple-400 bg-purple-100/50 dark:bg-purple-900/30 rounded p-2">
                    {aiResult.explanation}
                  </p>
                )}
                {status === 'lost' && aiResult.worstCells.length > 0 && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    High-risk cells you could have avoided:{' '}
                    {aiResult.worstCells.slice(0, 3).map(([r, c]) => `(${r + 1},${c + 1})`).join(', ')}
                  </p>
                )}
              </div>
            )}

            {/* Win/loss messages for non-expert */}
            {aiCoachMode !== 'expert' && status === 'won' && (
              <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                Excellent! You cleared the board. 🏆
              </p>
            )}
            {aiCoachMode !== 'expert' && status === 'lost' && (
              <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                Tough luck. Even perfect logic hits 50/50 guesses sometimes. Try again!
              </p>
            )}

            {/* Idle proactive hint */}
            {proactiveHint && status === 'playing' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-start gap-2 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-lg p-2"
              >
                <AlertCircle className="w-3.5 h-3.5 text-yellow-500 mt-0.5 shrink-0" />
                <p className="text-xs text-yellow-800 dark:text-yellow-200">
                  Stuck? {proactiveHint}
                </p>
              </motion.div>
            )}

            {/* Waiting state */}
            {!showLive && !isExpertPostGame && status !== 'won' && status !== 'lost' && (
              <p className="text-xs text-purple-500 dark:text-purple-400">
                {aiCoachMode === 'expert'
                  ? 'Play on your own — full analysis shown after the game.'
                  : 'Click a cell to start. I\'ll analyse the board as you play.'}
              </p>
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
