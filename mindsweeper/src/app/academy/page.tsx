'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, ChevronRight, ChevronLeft, CheckCircle, XCircle, Brain } from 'lucide-react';
import clsx from 'clsx';

interface Lesson {
  id: number;
  title: string;
  pattern: string;
  description: string;
  grid: (number | 'M' | '?' | 'F' | null)[][];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const LESSONS: Lesson[] = [
  {
    id: 1,
    title: 'Pattern 1-1',
    pattern: '1–1',
    description: 'When two "1"s share the same single hidden neighbour, that cell is a mine.',
    grid: [
      [null, null, null, null],
      [1, 1, '?', null],
      [null, null, null, null],
    ],
    question: 'What is cell "?" most likely to be?',
    options: ['Safe', 'A mine', 'Could be either'],
    correctIndex: 1,
    explanation: 'Both 1s can only satisfy their mine requirement through "?", so it must be a mine. Flag it!',
  },
  {
    id: 2,
    title: 'Pattern 1-2-1',
    pattern: '1–2–1',
    description: 'In a row of 1-2-1 along a wall, mines are at the ends, not the centre.',
    grid: [
      ['F', null, null, null, 'F'],
      [1, 2, 1, null, null],
      [null, null, null, null, null],
    ],
    question: 'Flags are on the corner cells. Is the cell directly below "2" safe?',
    options: ['Yes, it\'s 100% safe', 'No, it could be a mine', 'Not enough info'],
    correctIndex: 0,
    explanation: 'The 2 in the middle gets its two mines from the flagged corners. The cell below it has no remaining mine constraint from the 2 — it\'s safe.',
  },
  {
    id: 3,
    title: 'Counting Constraints',
    pattern: 'Full count',
    description: 'When a revealed number equals its hidden neighbours, all of them are mines.',
    grid: [
      [null, null, null],
      [3, '?', '?'],
      [null, '?', null],
    ],
    question: 'The "3" has exactly 3 hidden neighbours. What should you do?',
    options: ['Open one and guess', 'Flag all three hidden neighbours', 'Open the safest-looking one'],
    correctIndex: 1,
    explanation: '3 mines needed, 3 hidden neighbours — all three must be mines. Flag them confidently!',
  },
  {
    id: 4,
    title: 'Zero Mine Remaining',
    pattern: 'Satisfied number',
    description: 'When a number\'s mine count is already satisfied by flags, remaining hidden neighbours are safe.',
    grid: [
      ['F', null, null],
      [2, '?', '?'],
      ['F', null, null],
    ],
    question: 'The "2" already has 2 flags on its neighbours. What are the "?" cells?',
    options: ['Still possibly mines', '100% safe — click them', 'Need more info'],
    correctIndex: 1,
    explanation: 'The 2 has its quota filled (2 flags). Any remaining hidden neighbours are guaranteed safe. Click them all!',
  },
  {
    id: 5,
    title: 'Subset Deduction',
    pattern: 'A ⊂ B trick',
    description: 'If constraint A\'s cells are a subset of constraint B\'s cells, you can subtract to find mines in the difference.',
    grid: [
      [null, null, null, null],
      [1, '?', '?', null],
      [2, '?', '?', '?'],
    ],
    question: 'The top "1" covers cells a,b. The bottom "2" covers a,b,c. How many mines are in cell c?',
    options: ['0 mines — safe!', '1 mine — flag it!', 'Unknown'],
    correctIndex: 1,
    explanation: 'B = {a,b,c} with 2 mines, A = {a,b} with 1 mine → {c} = B − A = 2 − 1 = 1 mine. Cell c is definitely a mine!',
  },
];

export default function AcademyPage() {
  const [activeLesson, setActiveLesson] = useState<number | null>(null);
  const [answered, setAnswered] = useState<number | null>(null);
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  const lesson = activeLesson !== null ? LESSONS[activeLesson] : null;

  function handleAnswer(idx: number) {
    if (answered !== null) return;
    setAnswered(idx);
    if (idx === lesson!.correctIndex) {
      setCompleted(prev => new Set([...prev, lesson!.id]));
    }
  }

  function nextLesson() {
    if (activeLesson === null) return;
    if (activeLesson < LESSONS.length - 1) {
      setActiveLesson(activeLesson + 1);
      setAnswered(null);
    } else {
      setActiveLesson(null);
      setAnswered(null);
    }
  }

  function CellDisplay({ val }: { val: number | 'M' | '?' | 'F' | null }) {
    if (val === null) return <div className="w-9 h-9 bg-[var(--cell-revealed)] border border-[var(--border)] rounded-sm" />;
    if (val === '?') return (
      <div className="w-9 h-9 bg-[var(--cell-hidden)] border border-[var(--border)] rounded-sm flex items-center justify-center text-yellow-400 font-bold text-sm">?</div>
    );
    if (val === 'F') return (
      <div className="w-9 h-9 bg-[var(--cell-hidden)] border border-[var(--border)] rounded-sm flex items-center justify-center text-sm">🚩</div>
    );
    if (val === 'M') return (
      <div className="w-9 h-9 bg-red-400 border border-[var(--border)] rounded-sm flex items-center justify-center text-sm">💣</div>
    );
    const colors: Record<number, string> = { 1: 'text-blue-500', 2: 'text-green-600', 3: 'text-red-500' };
    return (
      <div className={clsx('w-9 h-9 bg-[var(--cell-revealed)] border border-[var(--border)] rounded-sm flex items-center justify-center font-bold text-sm', colors[val] ?? 'text-[var(--fg)]')}>
        {val}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-500" />
          AI Coach Academy
        </h1>
        <p className="text-sm text-[var(--fg-muted)] mt-1">
          Master the 5 key Minesweeper deduction patterns
        </p>
      </div>

      {lesson === null ? (
        /* Lesson list */
        <div className="space-y-3">
          {LESSONS.map((l, i) => (
            <motion.button
              key={l.id}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => { setActiveLesson(i); setAnswered(null); }}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-blue-400 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                  completed.has(l.id)
                    ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400'
                    : 'bg-[var(--bg-secondary)] text-[var(--fg-muted)]'
                )}>
                  {completed.has(l.id) ? <CheckCircle className="w-5 h-5" /> : i + 1}
                </div>
                <div>
                  <p className="font-semibold text-[var(--fg)]">{l.title}</p>
                  <p className="text-xs text-[var(--fg-muted)]">{l.description.slice(0, 60)}…</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--fg-muted)]" />
            </motion.button>
          ))}

          {completed.size === LESSONS.length && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 p-4 rounded-xl border border-green-400 bg-green-50 dark:bg-green-900/20 text-center"
            >
              <Brain className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="font-bold text-green-700 dark:text-green-300">🎉 All lessons completed!</p>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                You understand the key patterns. Now use the AI Coach in-game to practise!
              </p>
            </motion.div>
          )}
        </div>
      ) : (
        /* Active lesson */
        <AnimatePresence mode="wait">
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            {/* Back button */}
            <button
              onClick={() => { setActiveLesson(null); setAnswered(null); }}
              className="flex items-center gap-1 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to lessons
            </button>

            {/* Lesson card */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-mono">
                  {lesson.pattern}
                </span>
                <h2 className="font-bold text-lg text-[var(--fg)]">{lesson.title}</h2>
              </div>
              <p className="text-sm text-[var(--fg-muted)] mb-4">{lesson.description}</p>

              {/* Grid */}
              <div className="flex justify-center mb-5">
                <div className="inline-block border-2 border-[var(--border)] rounded-lg p-2 bg-[var(--bg-secondary)]">
                  {lesson.grid.map((row, r) => (
                    <div key={r} className="flex gap-0.5 mb-0.5">
                      {row.map((cell, c) => (
                        <CellDisplay key={c} val={cell} />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Question */}
              <p className="font-semibold text-[var(--fg)] mb-3">{lesson.question}</p>

              <div className="space-y-2">
                {lesson.options.map((opt, i) => {
                  const selected = answered === i;
                  const correct = i === lesson.correctIndex;
                  const showResult = answered !== null;

                  return (
                    <motion.button
                      key={i}
                      whileTap={answered === null ? { scale: 0.98 } : {}}
                      onClick={() => handleAnswer(i)}
                      disabled={answered !== null}
                      className={clsx(
                        'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors',
                        !showResult && 'border-[var(--border)] hover:border-blue-400 bg-[var(--card)] text-[var(--fg)]',
                        showResult && correct && 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300',
                        showResult && selected && !correct && 'border-red-500 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300',
                        showResult && !selected && !correct && 'border-[var(--border)] opacity-50 bg-[var(--card)] text-[var(--fg-muted)]',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        {opt}
                        {showResult && correct && <CheckCircle className="w-4 h-4 text-green-500" />}
                        {showResult && selected && !correct && <XCircle className="w-4 h-4 text-red-500" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Explanation */}
              <AnimatePresence>
                {answered !== null && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={clsx(
                      'mt-4 p-3 rounded-xl text-sm',
                      answered === lesson.correctIndex
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-300 dark:border-green-700'
                        : 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border border-orange-300 dark:border-orange-700'
                    )}
                  >
                    <Brain className="w-4 h-4 inline mr-1.5" />
                    {lesson.explanation}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Next */}
            {answered !== null && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileTap={{ scale: 0.95 }}
                onClick={nextLesson}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-2"
              >
                {(activeLesson ?? 0) < LESSONS.length - 1 ? (
                  <><span>Next Lesson</span><ChevronRight className="w-4 h-4" /></>
                ) : (
                  'Finish'
                )}
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
