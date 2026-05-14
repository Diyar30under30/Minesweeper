import { Board, Cell, getNeighbors } from './game';

export interface ProbabilityResult {
  board: Board;
  safeCells: [number, number][];
  mineCells: [number, number][];
  hint: string;
  confidence: number;
}

// Constraint-based mine probability solver
export function computeProbabilities(board: Board, totalMines: number): ProbabilityResult {
  const rows = board.length;
  const cols = board[0].length;

  // Start with uniform probability for all hidden cells
  const totalHidden = board.flat().filter(c => c.state === 'hidden').length;
  const totalFlagged = board.flat().filter(c => c.state === 'flagged').length;
  const remainingMines = totalMines - totalFlagged;

  const probMap = new Map<string, number>();
  const uniformProb = totalHidden > 0 ? remainingMines / totalHidden : 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].state === 'hidden') {
        probMap.set(`${r},${c}`, uniformProb);
      }
    }
  }

  // Apply constraints from revealed numbered cells
  const constraints: Array<{ cells: [number, number][]; mineCount: number }> = [];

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

      // If all hidden neighbors must be mines
      if (remainingMineCount === hiddenCoords.length) {
        for (const [hr, hc] of hiddenCoords) {
          probMap.set(`${hr},${hc}`, 1.0);
        }
      }

      // If no remaining mines, all hidden neighbors are safe
      if (remainingMineCount === 0) {
        for (const [hr, hc] of hiddenCoords) {
          probMap.set(`${hr},${hc}`, 0.0);
        }
      }

      // Propagate local probability estimate
      if (remainingMineCount > 0 && hiddenCoords.length > 0) {
        const localProb = remainingMineCount / hiddenCoords.length;
        for (const [hr, hc] of hiddenCoords) {
          const current = probMap.get(`${hr},${hc}`) ?? uniformProb;
          // Weighted average biased toward local constraint
          probMap.set(`${hr},${hc}`, (current + localProb) / 2);
        }
      }
    }
  }

  // Apply subset constraints to refine probabilities further
  applySubsetRefinement(constraints, probMap);

  // Build result board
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

  for (const [key, prob] of probMap) {
    const [r, c] = key.split(',').map(Number);
    if (prob === 0) safeCells.push([r, c]);
    if (prob === 1) mineCells.push([r, c]);
  }

  const hint = generateHint(safeCells, mineCells, probMap, board, uniformProb);
  const confidence = safeCells.length > 0 || mineCells.length > 0 ? 1.0 : Math.max(0, 1 - uniformProb);

  return { board: newBoard, safeCells, mineCells, hint, confidence };
}

function applySubsetRefinement(
  constraints: Array<{ cells: [number, number][]; mineCount: number }>,
  probMap: Map<string, number>
) {
  for (let i = 0; i < constraints.length; i++) {
    for (let j = 0; j < constraints.length; j++) {
      if (i === j) continue;
      const a = constraints[i];
      const b = constraints[j];

      const aKeys = new Set(a.cells.map(([r, c]) => `${r},${c}`));
      const bKeys = new Set(b.cells.map(([r, c]) => `${r},${c}`));

      // Check if b is subset of a
      const bIsSubset = b.cells.every(([r, c]) => aKeys.has(`${r},${c}`));
      if (!bIsSubset) continue;

      // a - b cells have (a.mineCount - b.mineCount) mines
      const diffMines = a.mineCount - b.mineCount;
      const diffCells = a.cells.filter(([r, c]) => !bKeys.has(`${r},${c}`));

      if (diffCells.length === 0) continue;

      if (diffMines === diffCells.length) {
        for (const [r, c] of diffCells) {
          probMap.set(`${r},${c}`, 1.0);
        }
      } else if (diffMines === 0) {
        for (const [r, c] of diffCells) {
          probMap.set(`${r},${c}`, 0.0);
        }
      }
    }
  }
}

function generateHint(
  safeCells: [number, number][],
  mineCells: [number, number][],
  probMap: Map<string, number>,
  board: Board,
  uniformProb: number
): string {
  if (safeCells.length > 0) {
    const [r, c] = safeCells[0];
    return `Cell (${r + 1}, ${c + 1}) is 100% safe — click it with confidence!`;
  }

  if (mineCells.length > 0) {
    const [r, c] = mineCells[0];
    return `Cell (${r + 1}, ${c + 1}) is definitely a mine — flag it!`;
  }

  // Find lowest probability hidden cell
  let minProb = Infinity;
  let minCell: [number, number] | null = null;

  for (const [key, prob] of probMap) {
    if (prob < minProb) {
      minProb = prob;
      minCell = key.split(',').map(Number) as [number, number];
    }
  }

  if (minCell && minProb < uniformProb * 0.7) {
    return `Best guess: Cell (${minCell[0] + 1}, ${minCell[1] + 1}) has only ${(minProb * 100).toFixed(0)}% mine chance.`;
  }

  if (uniformProb < 0.1) {
    return 'The board looks safe overall. Use the numbers to deduce the next move.';
  }

  return `No certain moves yet. Average mine probability is ${(uniformProb * 100).toFixed(0)}%. Look for patterns!`;
}
