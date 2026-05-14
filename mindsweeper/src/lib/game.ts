export type CellState = 'hidden' | 'revealed' | 'flagged' | 'question';
export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  state: CellState;
  neighborCount: number;
  probability?: number; // AI coach probability (0-1)
  probabilityRange?: { lower: number; upper: number }; // AI coach confidence band
}

export interface GameConfig {
  rows: number;
  cols: number;
  mines: number;
  name: string;
}

export const DIFFICULTIES: Record<string, GameConfig> = {
  beginner: { rows: 9, cols: 9, mines: 10, name: 'Beginner' },
  intermediate: { rows: 16, cols: 16, mines: 40, name: 'Intermediate' },
  expert: { rows: 16, cols: 30, mines: 99, name: 'Expert' },
  custom: { rows: 9, cols: 9, mines: 10, name: 'Custom' },
};

export type Board = Cell[][];

// Seeded pseudo-random number generator (mulberry32)
export function seededRandom(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEmptyBoard(rows: number, cols: number): Board {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      isMine: false,
      state: 'hidden' as CellState,
      neighborCount: 0,
    }))
  );
}

export function placeMines(
  board: Board,
  mines: number,
  safeRow: number,
  safeCol: number,
  rng?: () => number
): Board {
  const rand = rng ?? Math.random;
  const rows = board.length;
  const cols = board[0].length;
  const newBoard = board.map(r => r.map(c => ({ ...c })));

  const positions: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dr = Math.abs(r - safeRow);
      const dc = Math.abs(c - safeCol);
      if (dr > 1 || dc > 1) positions.push([r, c]);
    }
  }

  // Fisher-Yates shuffle
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  for (let i = 0; i < mines && i < positions.length; i++) {
    const [r, c] = positions[i];
    newBoard[r][c].isMine = true;
  }

  return computeNeighborCounts(newBoard);
}

export function computeNeighborCounts(board: Board): Board {
  return board.map(row =>
    row.map(cell => ({
      ...cell,
      neighborCount: getNeighbors(board, cell.row, cell.col).filter(n => n.isMine).length,
    }))
  );
}

export function getNeighbors(board: Board, row: number, col: number): Cell[] {
  const rows = board.length;
  const cols = board[0].length;
  const neighbors: Cell[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        neighbors.push(board[r][c]);
      }
    }
  }
  return neighbors;
}

export function revealCell(board: Board, row: number, col: number): Board {
  const cell = board[row][col];
  if (cell.state !== 'hidden') return board;

  const newBoard = board.map(r => r.map(c => ({ ...c })));
  newBoard[row][col] = { ...newBoard[row][col], state: 'revealed' };

  // Cascade reveal for empty cells
  if (!cell.isMine && cell.neighborCount === 0) {
    const queue: [number, number][] = [[row, col]];
    const visited = new Set<string>([`${row},${col}`]);

    while (queue.length > 0) {
      const [r, c] = queue.shift()!;
      const neighbors = getNeighbors(newBoard, r, c);
      for (const neighbor of neighbors) {
        const key = `${neighbor.row},${neighbor.col}`;
        if (!visited.has(key) && neighbor.state === 'hidden') {
          visited.add(key);
          newBoard[neighbor.row][neighbor.col] = { ...newBoard[neighbor.row][neighbor.col], state: 'revealed' };
          if (neighbor.neighborCount === 0 && !neighbor.isMine) {
            queue.push([neighbor.row, neighbor.col]);
          }
        }
      }
    }
  }

  return newBoard;
}

export function toggleFlag(board: Board, row: number, col: number): Board {
  const cell = board[row][col];
  if (cell.state === 'revealed') return board;

  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const cycle: CellState[] = ['hidden', 'flagged', 'question'];
  const idx = cycle.indexOf(cell.state);
  newBoard[row][col] = { ...newBoard[row][col], state: cycle[(idx + 1) % cycle.length] };
  return newBoard;
}

export function revealAllMines(board: Board): Board {
  return board.map(row =>
    row.map(cell => ({
      ...cell,
      state: cell.isMine ? 'revealed' : cell.state,
    }))
  );
}

export function checkWin(board: Board): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && cell.state !== 'revealed') return false;
    }
  }
  return true;
}

export function countFlags(board: Board): number {
  return board.flat().filter(c => c.state === 'flagged').length;
}

export function countRevealed(board: Board): number {
  return board.flat().filter(c => c.state === 'revealed' && !c.isMine).length;
}

export function getTotalSafe(board: Board): number {
  return board.flat().filter(c => !c.isMine).length;
}

// Chord reveal: if a revealed cell has enough flags around it, reveal its unrevealed neighbors
export function chordReveal(board: Board, row: number, col: number): Board {
  const cell = board[row][col];
  if (cell.state !== 'revealed' || cell.neighborCount === 0) return board;

  const neighbors = getNeighbors(board, row, col);
  const flagCount = neighbors.filter(n => n.state === 'flagged').length;
  if (flagCount !== cell.neighborCount) return board;

  let newBoard = board.map(r => r.map(c => ({ ...c })));
  for (const neighbor of neighbors) {
    if (neighbor.state === 'hidden') {
      newBoard = revealCell(newBoard, neighbor.row, neighbor.col);
    }
  }
  return newBoard;
}
