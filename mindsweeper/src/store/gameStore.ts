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

interface GameStore {
  board: Board;
  config: GameConfig;
  status: GameStatus;
  startTime: number | null;
  endTime: number | null;
  elapsedTime: number;
  minesLeft: number;
  isFirstClick: boolean;
  aiMode: boolean;
  aiResult: ProbabilityResult | null;
  difficulty: string;
  isDaily: boolean;
  dailyDate: string | null;
  dailyRng: (() => number) | null;

  // Actions
  newGame: (difficulty?: string, config?: Partial<GameConfig>) => void;
  startDaily: (date: string, rng: () => number, config: GameConfig) => void;
  handleCellClick: (row: number, col: number) => void;
  handleCellRightClick: (row: number, col: number) => void;
  handleCellDoubleClick: (row: number, col: number) => void;
  toggleAiMode: () => void;
  tick: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  board: createEmptyBoard(9, 9),
  config: DIFFICULTIES.beginner,
  status: 'idle',
  startTime: null,
  endTime: null,
  elapsedTime: 0,
  minesLeft: 10,
  isFirstClick: true,
  aiMode: false,
  aiResult: null,
  difficulty: 'beginner',
  isDaily: false,
  dailyDate: null,
  dailyRng: null,

  newGame: (difficulty = 'beginner', customConfig) => {
    const config = customConfig
      ? { ...DIFFICULTIES[difficulty], ...customConfig }
      : DIFFICULTIES[difficulty];
    set({
      board: createEmptyBoard(config.rows, config.cols),
      config,
      status: 'idle',
      startTime: null,
      endTime: null,
      elapsedTime: 0,
      minesLeft: config.mines,
      isFirstClick: true,
      aiMode: false,
      aiResult: null,
      difficulty,
      isDaily: false,
      dailyDate: null,
      dailyRng: null,
    });
  },

  startDaily: (date, rng, config) => {
    set({
      board: createEmptyBoard(config.rows, config.cols),
      config,
      status: 'idle',
      startTime: null,
      endTime: null,
      elapsedTime: 0,
      minesLeft: config.mines,
      isFirstClick: true,
      aiMode: false,
      aiResult: null,
      difficulty: 'daily',
      isDaily: true,
      dailyDate: date,
      dailyRng: rng,
    });
  },

  handleCellClick: (row, col) => {
    const { board, config, status, isFirstClick, dailyRng } = get();
    if (status === 'won' || status === 'lost') return;

    const cell = board[row][col];
    if (cell.state === 'flagged' || cell.state === 'question') return;
    if (cell.state === 'revealed') return;

    let newBoard = board;
    let newStatus: GameStatus = status;
    let startTime = get().startTime;

    if (isFirstClick) {
      // Place mines avoiding first click
      newBoard = placeMines(board, config.mines, row, col, dailyRng ?? undefined);
      startTime = Date.now();
      newStatus = 'playing';
    }

    newBoard = revealCell(newBoard, row, col);
    const clickedCell = newBoard[row][col];

    if (clickedCell.isMine) {
      newBoard = revealAllMines(newBoard);
      newStatus = 'lost';
      const duration = Math.floor((Date.now() - (startTime ?? Date.now())) / 1000);
      const record: GameRecord = {
        id: Date.now().toString(),
        difficulty: get().difficulty,
        startedAt: startTime ?? Date.now(),
        completedAt: Date.now(),
        duration,
        result: 'lost',
        boardSize: `${config.rows}x${config.cols}`,
        minesTotal: config.mines,
        cellsRevealed: countRevealed(newBoard),
        totalSafe: getTotalSafe(newBoard),
      };
      if (!get().isDaily) saveGameRecord(record);
    } else if (checkWin(newBoard)) {
      newStatus = 'won';
      const duration = Math.floor((Date.now() - (startTime ?? Date.now())) / 1000);
      const record: GameRecord = {
        id: Date.now().toString(),
        difficulty: get().difficulty,
        startedAt: startTime ?? Date.now(),
        completedAt: Date.now(),
        duration,
        result: 'won',
        boardSize: `${config.rows}x${config.cols}`,
        minesTotal: config.mines,
        cellsRevealed: countRevealed(newBoard),
        totalSafe: getTotalSafe(newBoard),
      };
      if (!get().isDaily) saveGameRecord(record);
    }

    const aiResult = get().aiMode && newStatus === 'playing'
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
    });
  },

  handleCellRightClick: (row, col) => {
    const { board, config, status } = get();
    if (status === 'won' || status === 'lost' || status === 'idle') return;

    const newBoard = toggleFlag(board, row, col);
    const aiResult = get().aiMode
      ? computeProbabilities(newBoard, config.mines)
      : null;

    set({
      board: newBoard,
      minesLeft: config.mines - countFlags(newBoard),
      aiResult,
    });
  },

  handleCellDoubleClick: (row, col) => {
    const { board, config, status } = get();
    if (status !== 'playing') return;

    let newBoard = chordReveal(board, row, col);
    let newStatus: GameStatus = status;

    // Check if any mine was hit
    const hitMine = newBoard.flat().find(c => c.isMine && c.state === 'revealed');
    if (hitMine) {
      newBoard = revealAllMines(newBoard);
      newStatus = 'lost';
      const duration = Math.floor((Date.now() - (get().startTime ?? Date.now())) / 1000);
      const record: GameRecord = {
        id: Date.now().toString(),
        difficulty: get().difficulty,
        startedAt: get().startTime ?? Date.now(),
        completedAt: Date.now(),
        duration,
        result: 'lost',
        boardSize: `${config.rows}x${config.cols}`,
        minesTotal: config.mines,
        cellsRevealed: countRevealed(newBoard),
        totalSafe: getTotalSafe(newBoard),
      };
      if (!get().isDaily) saveGameRecord(record);
    } else if (checkWin(newBoard)) {
      newStatus = 'won';
      const duration = Math.floor((Date.now() - (get().startTime ?? Date.now())) / 1000);
      const record: GameRecord = {
        id: Date.now().toString(),
        difficulty: get().difficulty,
        startedAt: get().startTime ?? Date.now(),
        completedAt: Date.now(),
        duration,
        result: 'won',
        boardSize: `${config.rows}x${config.cols}`,
        minesTotal: config.mines,
        cellsRevealed: countRevealed(newBoard),
        totalSafe: getTotalSafe(newBoard),
      };
      if (!get().isDaily) saveGameRecord(record);
    }

    set({
      board: newBoard,
      status: newStatus,
      endTime: newStatus === 'won' || newStatus === 'lost' ? Date.now() : null,
      minesLeft: config.mines - countFlags(newBoard),
    });
  },

  toggleAiMode: () => {
    const { aiMode, board, config, status } = get();
    const newAiMode = !aiMode;
    const aiResult = newAiMode && status === 'playing'
      ? computeProbabilities(board, config.mines)
      : null;
    set({ aiMode: newAiMode, aiResult });
  },

  tick: () => {
    const { status, startTime } = get();
    if (status === 'playing' && startTime) {
      set({ elapsedTime: Math.floor((Date.now() - startTime) / 1000) });
    }
  },
}));
