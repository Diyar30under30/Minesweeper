'use client';

import { create } from 'zustand';
import {
  Board,
  GameConfig,
  GameStatus,
  DIFFICULTIES,
  createEmptyBoard,
  placeMines,
  revealCell,
  toggleFlag,
  revealAllMines,
  checkWin,
  countFlags,
  countRevealed,
  getTotalSafe,
  chordReveal,
} from '@/lib/game';
import { computeProbabilities, ProbabilityResult } from '@/lib/probability';
import { saveGameRecord, GameRecord } from '@/lib/storage';
import { coinsForResult } from '@/lib/coins';

export type AiCoachMode = 'beginner' | 'advanced' | 'expert' | 'off';

export const BLITZ_CONFIG: GameConfig = { rows: 8, cols: 8, mines: 8, name: 'Blitz' };
export const BLITZ_DURATION = 120; // 2 minutes

interface GameStore {
  board: Board;
  config: GameConfig;
  status: GameStatus;
  startTime: number | null;
  endTime: number | null;
  elapsedMs: number;
  minesLeft: number;
  isFirstClick: boolean;
  aiMode: boolean;
  aiCoachMode: AiCoachMode;
  aiResult: ProbabilityResult | null;
  difficulty: string;
  isDaily: boolean;
  isBlitz: boolean;
  blitzTimeLeft: number;
  blitzScore: number;
  dailyDate: string | null;
  dailyRng: (() => number) | null;
  lastHintShownAt: number | null;
  coinsEarned: number;

  newGame: (difficulty?: string, config?: Partial<GameConfig>) => void;
  startDaily: (date: string, rng: () => number, config: GameConfig) => void;
  startBlitz: () => void;
  handleCellClick: (row: number, col: number) => void;
  handleCellRightClick: (row: number, col: number) => void;
  handleCellDoubleClick: (row: number, col: number) => void;
  toggleAiMode: () => void;
  setAiCoachMode: (mode: AiCoachMode) => void;
  tick: () => void;
  tickMs: () => void;
}

function makeRecord(
  difficulty: string,
  config: GameConfig,
  startTime: number,
  result: 'won' | 'lost',
  board: Board
): GameRecord {
  const duration = Math.floor((Date.now() - startTime) / 1000);
  return {
    id: Date.now().toString(),
    difficulty,
    startedAt: startTime,
    completedAt: Date.now(),
    duration,
    result,
    boardSize: `${config.rows}x${config.cols}`,
    minesTotal: config.mines,
    cellsRevealed: countRevealed(board),
    totalSafe: getTotalSafe(board),
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  board: createEmptyBoard(9, 9),
  config: DIFFICULTIES.beginner,
  status: 'idle',
  startTime: null,
  endTime: null,
  elapsedMs: 0,
  minesLeft: 10,
  isFirstClick: true,
  aiMode: false,
  aiCoachMode: 'beginner',
  aiResult: null,
  difficulty: 'beginner',
  isDaily: false,
  isBlitz: false,
  blitzTimeLeft: BLITZ_DURATION,
  blitzScore: 0,
  dailyDate: null,
  dailyRng: null,
  lastHintShownAt: null,
  coinsEarned: 0,

  newGame: (difficulty = 'beginner', customConfig) => {
    const config = customConfig
      ? { ...DIFFICULTIES[difficulty] ?? DIFFICULTIES.beginner, ...customConfig }
      : DIFFICULTIES[difficulty] ?? DIFFICULTIES.beginner;
    set({
      board: createEmptyBoard(config.rows, config.cols),
      config,
      status: 'idle',
      startTime: null,
      endTime: null,
      elapsedMs: 0,
      minesLeft: config.mines,
      isFirstClick: true,
      aiMode: get().aiMode,
      aiResult: null,
      difficulty,
      isDaily: false,
      isBlitz: false,
      blitzTimeLeft: BLITZ_DURATION,
      blitzScore: 0,
      dailyDate: null,
      dailyRng: null,
      lastHintShownAt: null,
      coinsEarned: 0,
    });
  },

  startDaily: (date, rng, config) => {
    set({
      board: createEmptyBoard(config.rows, config.cols),
      config,
      status: 'idle',
      startTime: null,
      endTime: null,
      elapsedMs: 0,
      minesLeft: config.mines,
      isFirstClick: true,
      aiMode: get().aiMode,
      aiResult: null,
      difficulty: 'daily',
      isDaily: true,
      isBlitz: false,
      blitzTimeLeft: BLITZ_DURATION,
      blitzScore: 0,
      dailyDate: date,
      dailyRng: rng,
      lastHintShownAt: null,
      coinsEarned: 0,
    });
  },

  startBlitz: () => {
    set({
      board: createEmptyBoard(BLITZ_CONFIG.rows, BLITZ_CONFIG.cols),
      config: BLITZ_CONFIG,
      status: 'idle',
      startTime: null,
      endTime: null,
      elapsedMs: 0,
      minesLeft: BLITZ_CONFIG.mines,
      isFirstClick: true,
      aiMode: false,
      aiResult: null,
      difficulty: 'blitz',
      isDaily: false,
      isBlitz: true,
      blitzTimeLeft: BLITZ_DURATION,
      blitzScore: 0,
      dailyDate: null,
      dailyRng: null,
      lastHintShownAt: null,
      coinsEarned: 0,
    });
  },

  handleCellClick: (row, col) => {
    const { board, config, status, isFirstClick, dailyRng, isBlitz, blitzScore, difficulty } = get();
    if (status === 'won' || status === 'lost') return;
    if (isBlitz && get().blitzTimeLeft <= 0) return;

    const cell = board[row][col];
    if (cell.state === 'flagged' || cell.state === 'question' || cell.state === 'revealed') return;

    let newBoard = board;
    let newStatus: GameStatus = status;
    let startTime = get().startTime;

    if (isFirstClick) {
      newBoard = placeMines(board, config.mines, row, col, dailyRng ?? undefined);
      startTime = Date.now();
      newStatus = 'playing';
    }

    newBoard = revealCell(newBoard, row, col);
    const clickedCell = newBoard[row][col];

    let newBlitzScore = blitzScore;
    if (isBlitz && !clickedCell.isMine) {
      newBlitzScore += 10 * (newBoard.flat().filter(c => c.state === 'revealed' && !c.isMine).length - countRevealed(board));
    }

    if (clickedCell.isMine) {
      newBoard = revealAllMines(newBoard);
      newStatus = 'lost';
      if (isBlitz) newBlitzScore = Math.max(0, newBlitzScore - 200);
      const record = makeRecord(difficulty, config, startTime ?? Date.now(), 'lost', newBoard);
      if (!get().isDaily) saveGameRecord(record);
    } else if (checkWin(newBoard)) {
      newStatus = 'won';
      if (isBlitz) newBlitzScore += 500;
      const record = makeRecord(difficulty, config, startTime ?? Date.now(), 'won', newBoard);
      if (!get().isDaily) saveGameRecord(record);
    }

    const coinsEarned = (newStatus === 'won' || newStatus === 'lost')
      ? coinsForResult(newStatus, difficulty)
      : 0;

    const aiResult = get().aiMode && get().aiCoachMode !== 'expert' && newStatus === 'playing'
      ? computeProbabilities(newBoard, config.mines)
      : null;

    set({
      board: newBoard,
      status: newStatus,
      startTime,
      endTime: newStatus === 'won' || newStatus === 'lost' ? Date.now() : null,
      isFirstClick: false,
      minesLeft: config.mines - countFlags(newBoard),
      aiResult,
      blitzScore: newBlitzScore,
      lastHintShownAt: get().lastHintShownAt,
      coinsEarned,
    });
  },

  handleCellRightClick: (row, col) => {
    const { board, config, status } = get();
    if (status === 'won' || status === 'lost' || status === 'idle') return;

    const newBoard = toggleFlag(board, row, col);
    const aiResult = get().aiMode && get().aiCoachMode !== 'expert'
      ? computeProbabilities(newBoard, config.mines)
      : null;

    set({
      board: newBoard,
      minesLeft: config.mines - countFlags(newBoard),
      aiResult,
    });
  },

  handleCellDoubleClick: (row, col) => {
    const { board, config, status, difficulty } = get();
    if (status !== 'playing') return;

    let newBoard = chordReveal(board, row, col);
    let newStatus: GameStatus = status;

    const hitMine = newBoard.flat().find(c => c.isMine && c.state === 'revealed');
    if (hitMine) {
      newBoard = revealAllMines(newBoard);
      newStatus = 'lost';
      const record = makeRecord(difficulty, config, get().startTime ?? Date.now(), 'lost', newBoard);
      if (!get().isDaily) saveGameRecord(record);
    } else if (checkWin(newBoard)) {
      newStatus = 'won';
      const record = makeRecord(difficulty, config, get().startTime ?? Date.now(), 'won', newBoard);
      if (!get().isDaily) saveGameRecord(record);
    }

    const coinsEarned = (newStatus === 'won' || newStatus === 'lost')
      ? coinsForResult(newStatus, difficulty)
      : 0;

    set({
      board: newBoard,
      status: newStatus,
      endTime: newStatus === 'won' || newStatus === 'lost' ? Date.now() : null,
      minesLeft: config.mines - countFlags(newBoard),
      coinsEarned,
    });
  },

  toggleAiMode: () => {
    const { aiMode, board, config, status, aiCoachMode } = get();
    const newAiMode = !aiMode;
    const aiResult = newAiMode && aiCoachMode !== 'expert' && status === 'playing'
      ? computeProbabilities(board, config.mines)
      : null;
    set({ aiMode: newAiMode, aiResult });
  },

  setAiCoachMode: (mode) => {
    const { board, config, status, aiMode } = get();
    const aiResult = aiMode && mode !== 'expert' && status === 'playing'
      ? computeProbabilities(board, config.mines)
      : null;
    set({ aiCoachMode: mode, aiResult });
  },

  tick: () => {
    const { status, startTime, isBlitz, blitzTimeLeft } = get();
    if (status === 'playing' && startTime) {
      const elapsed = Date.now() - startTime;
      if (isBlitz) {
        const remaining = Math.max(0, BLITZ_DURATION - Math.floor(elapsed / 1000));
        if (remaining <= 0 && blitzTimeLeft > 0) {
          set({ blitzTimeLeft: 0, status: 'lost', endTime: Date.now() });
        } else {
          set({ blitzTimeLeft: remaining, elapsedMs: elapsed });
        }
      } else {
        set({ elapsedMs: elapsed });
      }
    }
  },

  tickMs: () => {
    const { status, startTime } = get();
    if (status === 'playing' && startTime) {
      set({ elapsedMs: Date.now() - startTime });
    }
  },
}));
