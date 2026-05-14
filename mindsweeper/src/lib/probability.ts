import { Board, Cell, getNeighbors } from './game';

export interface ProbabilityResult {
  board: Board;
  safeCells: [number, number][];
  mineCells: [number, number][];
  hint: string;
  explanation: string;
  confidence: number;
  bestMove: [number, number] | null;
  worstCells: [number, number][];
}

interface Constraint {
  cells: [number, number][];
  mineCount: number;
}

export function computeProbabilities(board: Board, totalMines: number): ProbabilityResult {
  const rows = board.length;
  const cols = board[0].length;

  const totalHidden = board.flat().filter(c => c.state === 'hidden').length;
  const totalFlagged = board.flat().filter(c => c.state === 'flagged').length;
  const remainingMines = totalMines - totalFlagged;

  const uniformProb = totalHidden > 0 ? remainingMines / totalHidden : 0;
  const probMap = new Map<string, number>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].state === 'hidden') {
        probMap.set(`${r},${c}`, uniformProb);
      }
    }
  }

  const constraints: Constraint[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = board[r][c];
      if (cell.state !== 'revealed' || cell.neighborCount === 0) continue;

      const neighbors = getNeighbors(board, r, c);
      const flaggedNeighbors = neighbors.filter(n => n.state === 'flagged').length;
      const hiddenNeighbors = neighbors.filter(n => n.state === 'hidden') as Cell[];

      if (hiddenNeighbors.length === 0) continue;

      const remainingMineCount = cell.neighborCount - flaggedNeighbors;
      if (remainingMineCount < 0) continue;

      const hiddenCoords: [number, number][] = hiddenNeighbors.map(n => [n.row, n.col]);
      constraints.push({ cells: hiddenCoords, mineCount: remainingMineCount });

      if (remainingMineCount === hiddenCoords.length) {
        for (const [hr, hc] of hiddenCoords) probMap.set(`${hr},${hc}`, 1.0);
      }
      if (remainingMineCount === 0) {
        for (const [hr, hc] of hiddenCoords) probMap.set(`${hr},${hc}`, 0.0);
      }

      if (remainingMineCount > 0 && hiddenCoords.length > 0) {
        const localProb = remainingMineCount / hiddenCoords.length;
        for (const [hr, hc] of hiddenCoords) {
          const current = probMap.get(`${hr},${hc}`) ?? uniformProb;
          probMap.set(`${hr},${hc}`, (current + localProb) / 2);
        }
      }
    }
  }

  applySubsetRefinement(constraints, probMap);

  // Monte Carlo for ambiguous cells
  const ambiguousCells = [...probMap.entries()].filter(([, p]) => p > 0.05 && p < 0.95);
  if (ambiguousCells.length > 0 && ambiguousCells.length <= 20 && constraints.length > 0) {
    runMonteCarlo(constraints, probMap, remainingMines, 800);
  }

  const newBoard = board.map(row =>
    row.map(cell => ({
      ...cell,
      probability: cell.state === 'hidden'
        ? (probMap.get(`${cell.row},${cell.col}`) ?? uniformProb)
        : undefined,
    }))
  );

  const safeCells: [number, number][] = [];
  const mineCells: [number, number][] = [];
  const worstCells: [number, number][] = [];

  for (const [key, prob] of probMap) {
    const [r, c] = key.split(',').map(Number);
    if (prob <= 0.01) safeCells.push([r, c]);
    if (prob >= 0.99) mineCells.push([r, c]);
    if (prob >= 0.75) worstCells.push([r, c]);
  }

  let bestMove: [number, number] | null = null;
  let minProb = Infinity;
  for (const [key, prob] of probMap) {
    if (prob < minProb) {
      minProb = prob;
      bestMove = key.split(',').map(Number) as [number, number];
    }
  }

  const { hint, explanation } = generateHint(safeCells, mineCells, probMap, board, uniformProb, bestMove, minProb);
  const confidence = safeCells.length > 0 || mineCells.length > 0 ? 1.0 : Math.max(0, 1 - uniformProb);

  return { board: newBoard, safeCells, mineCells, hint, explanation, confidence, bestMove, worstCells };
}

function applySubsetRefinement(constraints: Constraint[], probMap: Map<string, number>) {
  for (let i = 0; i < constraints.length; i++) {
    for (let j = 0; j < constraints.length; j++) {
      if (i === j) continue;
      const a = constraints[i];
      const b = constraints[j];

      const aKeys = new Set(a.cells.map(([r, c]) => `${r},${c}`));
      const bIsSubset = b.cells.every(([r, c]) => aKeys.has(`${r},${c}`));
      if (!bIsSubset) continue;

      const diffMines = a.mineCount - b.mineCount;
      const diffCells = a.cells.filter(([r, c]) => {
        const bKeys = new Set(b.cells.map(([br, bc]) => `${br},${bc}`));
        return !bKeys.has(`${r},${c}`);
      });

      if (diffCells.length === 0) continue;

      if (diffMines === diffCells.length) {
        for (const [r, c] of diffCells) probMap.set(`${r},${c}`, 1.0);
      } else if (diffMines === 0) {
        for (const [r, c] of diffCells) probMap.set(`${r},${c}`, 0.0);
      }
    }
  }
}

function runMonteCarlo(
  constraints: Constraint[],
  probMap: Map<string, number>,
  remainingMines: number,
  iterations: number
) {
  const cells = [...probMap.keys()];
  if (cells.length === 0 || remainingMines <= 0) return;

  const counts = new Map<string, number>(cells.map(k => [k, 0]));
  let valid = 0;

  for (let iter = 0; iter < iterations; iter++) {
    const shuffled = [...cells].sort(() => Math.random() - 0.5);
    const mineSet = new Set(shuffled.slice(0, remainingMines));

    let ok = true;
    for (const con of constraints) {
      const minesInCon = con.cells.filter(([r, c]) => mineSet.has(`${r},${c}`)).length;
      if (minesInCon !== con.mineCount) { ok = false; break; }
    }

    if (ok) {
      valid++;
      for (const k of mineSet) {
        if (counts.has(k)) counts.set(k, counts.get(k)! + 1);
      }
    }
  }

  if (valid > 50) {
    for (const [k, count] of counts) {
      const existing = probMap.get(k) ?? 0;
      if (existing > 0.01 && existing < 0.99) {
        probMap.set(k, count / valid);
      }
    }
  }
}

function generateHint(
  safeCells: [number, number][],
  mineCells: [number, number][],
  probMap: Map<string, number>,
  board: Board,
  uniformProb: number,
  bestMove: [number, number] | null,
  bestProb: number
): { hint: string; explanation: string } {
  if (safeCells.length > 0) {
    const [r, c] = safeCells[0];
    return {
      hint: `Cell (${r + 1},${c + 1}) is 100% safe — click it!`,
      explanation: detectPattern(board, r, c) ??
        `The constraints from nearby numbers guarantee cell (${r + 1},${c + 1}) contains no mine.`,
    };
  }

  if (mineCells.length > 0) {
    const [r, c] = mineCells[0];
    return {
      hint: `Cell (${r + 1},${c + 1}) is 100% a mine — flag it!`,
      explanation: detectPattern(board, r, c) ??
        `All surrounding constraints point to a mine at (${r + 1},${c + 1}).`,
    };
  }

  if (bestMove && bestProb < uniformProb * 0.7) {
    const pct = (bestProb * 100).toFixed(0);
    return {
      hint: `Best guess: (${bestMove[0] + 1},${bestMove[1] + 1}) — only ${pct}% mine chance.`,
      explanation: `No certain moves. Cell (${bestMove[0] + 1},${bestMove[1] + 1}) has the lowest calculated risk at ${pct}%. Average is ${(uniformProb * 100).toFixed(0)}%.`,
    };
  }

  return {
    hint: `No certain moves. Average mine chance: ${(uniformProb * 100).toFixed(0)}%.`,
    explanation: 'Look for numbered cells where the count matches the remaining hidden neighbors — those are guaranteed mines.',
  };
}

function detectPattern(board: Board, r: number, c: number): string | null {
  const neighbors = getNeighbors(board, r, c);
  const revealedNums = neighbors.filter(n => n.state === 'revealed' && n.neighborCount > 0);

  for (const num of revealedNums) {
    const nn = getNeighbors(board, num.row, num.col);
    const flagged = nn.filter(n => n.state === 'flagged').length;
    const hidden = nn.filter(n => n.state === 'hidden').length;
    const remaining = num.neighborCount - flagged;

    if (remaining === 0 && hidden > 0) {
      return `The ${num.neighborCount} at (${num.row + 1},${num.col + 1}) has all its mines flagged — remaining hidden cells are safe.`;
    }
    if (remaining === hidden) {
      return `The ${num.neighborCount} at (${num.row + 1},${num.col + 1}) needs exactly ${remaining} more mine(s) among ${hidden} hidden cells — all must be mines.`;
    }
  }
  return null;
}
