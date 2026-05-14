import { Board, Cell, getNeighbors } from './game';

export interface ProbabilityBand {
  lower: number;
  upper: number;
}

export interface ProbabilityResult {
  board: Board;
  safeCells: [number, number][];
  mineCells: [number, number][];
  hint: string;
  explanation: string;
  confidence: number;
  bestMove: [number, number] | null;
  worstCells: [number, number][];
  probabilityBands: Record<string, ProbabilityBand>;
  analysisMethod: 'constraints' | 'monte-carlo' | 'uniform';
  simulationsRun: number;
}

interface Constraint {
  cells: [number, number][];
  mineCount: number;
  source: [number, number];
}

interface MonteCarloResult {
  validLayouts: number;
  probabilities: Map<string, number>;
}

const MONTE_CARLO_ITERATIONS = 1000;

export function computeProbabilities(board: Board, totalMines: number): ProbabilityResult {
  const rows = board.length;
  const cols = board[0].length;

  const totalHidden = board.flat().filter(c => c.state === 'hidden').length;
  const totalFlagged = board.flat().filter(c => c.state === 'flagged').length;
  const remainingMines = Math.max(0, totalMines - totalFlagged);

  const uniformProb = totalHidden > 0 ? remainingMines / totalHidden : 0;
  const probMap = new Map<string, number>();
  const bandMap = new Map<string, ProbabilityBand>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].state === 'hidden') {
        const key = `${r},${c}`;
        probMap.set(key, clamp01(uniformProb));
        bandMap.set(key, { lower: clamp01(uniformProb * 0.75), upper: clamp01(uniformProb * 1.25) });
      }
    }
  }

  const constraints = collectConstraints(board);

  for (const constraint of constraints) {
    if (constraint.mineCount === constraint.cells.length) {
      for (const [r, c] of constraint.cells) setCertain(probMap, bandMap, `${r},${c}`, 1);
    } else if (constraint.mineCount === 0) {
      for (const [r, c] of constraint.cells) setCertain(probMap, bandMap, `${r},${c}`, 0);
    } else if (constraint.cells.length > 0) {
      const localProb = constraint.mineCount / constraint.cells.length;
      for (const [r, c] of constraint.cells) {
        const key = `${r},${c}`;
        const current = probMap.get(key) ?? uniformProb;
        if (current > 0.01 && current < 0.99) {
          probMap.set(key, clamp01((current + localProb) / 2));
          widenBand(bandMap, key, localProb, 0.08);
        }
      }
    }
  }

  applySubsetRefinement(constraints, probMap, bandMap);

  let analysisMethod: ProbabilityResult['analysisMethod'] = constraints.length > 0 ? 'constraints' : 'uniform';
  let simulationsRun = 0;
  const ambiguousCells = [...probMap.entries()].filter(([, p]) => p > 0.01 && p < 0.99);
  if (ambiguousCells.length > 0 && constraints.length > 0) {
    const mc = runMonteCarlo(constraints, probMap, remainingMines, MONTE_CARLO_ITERATIONS);
    simulationsRun = MONTE_CARLO_ITERATIONS;
    if (mc.validLayouts > 0) {
      analysisMethod = 'monte-carlo';
      for (const [key, probability] of mc.probabilities) {
        const existing = probMap.get(key) ?? uniformProb;
        if (existing > 0.01 && existing < 0.99) {
          probMap.set(key, probability);
          const margin = Math.max(0.02, Math.sqrt((probability * (1 - probability)) / mc.validLayouts) * 1.96);
          bandMap.set(key, { lower: clamp01(probability - margin), upper: clamp01(probability + margin) });
        }
      }
    }
  }

  const probabilityBands = Object.fromEntries(bandMap.entries());
  const newBoard = board.map(row =>
    row.map(cell => {
      const key = `${cell.row},${cell.col}`;
      return {
        ...cell,
        probability: cell.state === 'hidden' ? (probMap.get(key) ?? uniformProb) : undefined,
        probabilityRange: cell.state === 'hidden' ? bandMap.get(key) : undefined,
      };
    })
  );

  const safeCells: [number, number][] = [];
  const mineCells: [number, number][] = [];
  const worstCells: [number, number][] = [];

  for (const [key, prob] of probMap) {
    const [r, c] = key.split(',').map(Number);
    const band = bandMap.get(key);
    if (prob <= 0.01 || band?.upper === 0) safeCells.push([r, c]);
    if (prob >= 0.99 || band?.lower === 1) mineCells.push([r, c]);
    if (prob >= 0.75) worstCells.push([r, c]);
  }

  let bestMove: [number, number] | null = null;
  let minRisk = Infinity;
  for (const [key, prob] of probMap) {
    const upperBound = bandMap.get(key)?.upper ?? prob;
    const riskScore = prob * 0.7 + upperBound * 0.3;
    if (riskScore < minRisk) {
      minRisk = riskScore;
      bestMove = key.split(',').map(Number) as [number, number];
    }
  }

  const { hint, explanation } = generateHint({
    safeCells,
    mineCells,
    probMap,
    bandMap,
    board,
    uniformProb,
    bestMove,
    analysisMethod,
    simulationsRun,
  });
  const confidence = safeCells.length > 0 || mineCells.length > 0 ? 1.0 : Math.max(0, 1 - uniformProb);

  return {
    board: newBoard,
    safeCells,
    mineCells,
    hint,
    explanation,
    confidence,
    bestMove,
    worstCells,
    probabilityBands,
    analysisMethod,
    simulationsRun,
  };
}

function collectConstraints(board: Board): Constraint[] {
  const constraints: Constraint[] = [];

  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[0].length; c++) {
      const cell = board[r][c];
      if (cell.state !== 'revealed' || cell.neighborCount === 0) continue;

      const neighbors = getNeighbors(board, r, c);
      const flaggedNeighbors = neighbors.filter(n => n.state === 'flagged').length;
      const hiddenNeighbors = neighbors.filter(n => n.state === 'hidden') as Cell[];
      const remainingMineCount = cell.neighborCount - flaggedNeighbors;

      if (hiddenNeighbors.length === 0 || remainingMineCount < 0) continue;

      constraints.push({
        cells: hiddenNeighbors.map(n => [n.row, n.col]),
        mineCount: remainingMineCount,
        source: [r, c],
      });
    }
  }

  return constraints;
}

function applySubsetRefinement(
  constraints: Constraint[],
  probMap: Map<string, number>,
  bandMap: Map<string, ProbabilityBand>
) {
  for (let i = 0; i < constraints.length; i++) {
    for (let j = 0; j < constraints.length; j++) {
      if (i === j) continue;
      const a = constraints[i];
      const b = constraints[j];

      const aKeys = new Set(a.cells.map(([r, c]) => `${r},${c}`));
      const bKeys = new Set(b.cells.map(([r, c]) => `${r},${c}`));
      const bIsSubset = b.cells.every(([r, c]) => aKeys.has(`${r},${c}`));
      if (!bIsSubset) continue;

      const diffMines = a.mineCount - b.mineCount;
      const diffCells = a.cells.filter(([r, c]) => !bKeys.has(`${r},${c}`));

      if (diffCells.length === 0) continue;

      if (diffMines === diffCells.length) {
        for (const [r, c] of diffCells) setCertain(probMap, bandMap, `${r},${c}`, 1);
      } else if (diffMines === 0) {
        for (const [r, c] of diffCells) setCertain(probMap, bandMap, `${r},${c}`, 0);
      }
    }
  }
}

function runMonteCarlo(
  constraints: Constraint[],
  probMap: Map<string, number>,
  remainingMines: number,
  iterations: number
): MonteCarloResult {
  const cells = [...probMap.keys()];
  if (cells.length === 0) return { validLayouts: 0, probabilities: new Map() };
  if (remainingMines <= 0) return { validLayouts: iterations, probabilities: new Map(cells.map(k => [k, 0])) };

  const counts = new Map<string, number>(cells.map(k => [k, 0]));
  let valid = 0;

  for (let iter = 0; iter < iterations; iter++) {
    const mineSet = weightedSample(cells, probMap, Math.min(remainingMines, cells.length));

    let ok = true;
    for (const con of constraints) {
      const minesInCon = con.cells.filter(([r, c]) => mineSet.has(`${r},${c}`)).length;
      if (minesInCon !== con.mineCount) { ok = false; break; }
    }

    if (ok) {
      valid++;
      for (const k of mineSet) {
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    }
  }

  const probabilities = new Map<string, number>();
  if (valid > 0) {
    for (const [k, count] of counts) probabilities.set(k, count / valid);
  }

  return { validLayouts: valid, probabilities };
}

function weightedSample(cells: string[], probMap: Map<string, number>, count: number): Set<string> {
  const pool = [...cells];
  const selected = new Set<string>();

  while (selected.size < count && pool.length > 0) {
    const totalWeight = pool.reduce((sum, key) => sum + Math.max(0.02, probMap.get(key) ?? 0.02), 0);
    let pick = Math.random() * totalWeight;
    const idx = pool.findIndex(key => {
      pick -= Math.max(0.02, probMap.get(key) ?? 0.02);
      return pick <= 0;
    });
    const chosenIndex = idx === -1 ? pool.length - 1 : idx;
    selected.add(pool[chosenIndex]);
    pool.splice(chosenIndex, 1);
  }

  return selected;
}

interface HintInput {
  safeCells: [number, number][];
  mineCells: [number, number][];
  probMap: Map<string, number>;
  bandMap: Map<string, ProbabilityBand>;
  board: Board;
  uniformProb: number;
  bestMove: [number, number] | null;
  analysisMethod: ProbabilityResult['analysisMethod'];
  simulationsRun: number;
}

function generateHint(input: HintInput): { hint: string; explanation: string } {
  const { safeCells, mineCells, probMap, bandMap, board, uniformProb, bestMove, analysisMethod, simulationsRun } = input;

  const methodText = analysisMethod === 'monte-carlo'
    ? `I sampled ${simulationsRun} valid mine configurations and averaged the results.`
    : analysisMethod === 'constraints'
      ? 'I deduced this from numbered cells near the border.'
      : 'No revealed numbers are adjacent yet — using global mine density.';

  if (safeCells.length > 0 && mineCells.length > 0) {
    const [sr, sc] = safeCells[0];
    const [mr, mc] = mineCells[0];
    const safePattern = detectPattern(board, sr, sc);
    return {
      hint: `(${sr + 1},${sc + 1}) is 100% safe — open it. Flag (${mr + 1},${mc + 1}) first.`,
      explanation: safePattern
        ?? `${methodText} Cell (${mr + 1},${mc + 1}) is a certain mine — mark it. Cell (${sr + 1},${sc + 1}) has zero mine probability across all valid layouts.`,
    };
  }

  if (safeCells.length > 0) {
    const [r, c] = safeCells[0];
    const pattern = detectPattern(board, r, c);
    const extras = safeCells.length > 1 ? ` (${safeCells.length - 1} more safe cell${safeCells.length > 2 ? 's' : ''} found)` : '';
    return {
      hint: `(${r + 1},${c + 1}) is guaranteed safe — click it!${extras}`,
      explanation: pattern ?? `${methodText} Cell (${r + 1},${c + 1}) appears mine-free in every valid arrangement. Mine probability: 0%.`,
    };
  }

  if (mineCells.length > 0) {
    const [r, c] = mineCells[0];
    const pattern = detectPattern(board, r, c);
    const extras = mineCells.length > 1 ? ` (+${mineCells.length - 1} more)` : '';
    return {
      hint: `Flag (${r + 1},${c + 1}) — it's definitely a mine.${extras}`,
      explanation: pattern ?? `${methodText} All valid mine layouts require a mine at (${r + 1},${c + 1}). Probability: 100%.`,
    };
  }

  if (bestMove) {
    const key = `${bestMove[0]},${bestMove[1]}`;
    const prob = probMap.get(key) ?? uniformProb;
    const band = bandMap.get(key) ?? { lower: prob, upper: prob };
    const riskLabel = prob < 0.2 ? 'low' : prob < 0.5 ? 'moderate' : 'elevated';
    return {
      hint: `Best guess: (${bestMove[0] + 1},${bestMove[1] + 1}) — ${riskLabel} risk at ${formatBand(band)}.`,
      explanation: `${methodText} No move is logically certain. (${bestMove[0] + 1},${bestMove[1] + 1}) has the lowest probabilistic risk. Board average is ${(uniformProb * 100).toFixed(0)}% per cell.`,
    };
  }

  return {
    hint: `Pure probability: ${(uniformProb * 100).toFixed(0)}% mine chance per cell.`,
    explanation: 'No deductions possible from current revealed cells. Look for a numbered cell where the count equals the number of hidden neighbors — all are mines. Or where all mines are already flagged — the rest are safe.',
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
      return `The ${num.neighborCount} at (${num.row + 1},${num.col + 1}) already has all mines flagged — remaining hidden cells around it are safe.`;
    }
    if (remaining === hidden) {
      return `The ${num.neighborCount} at (${num.row + 1},${num.col + 1}) needs exactly ${remaining} more mine(s) among ${hidden} hidden cells — all of them must be mines.`;
    }
  }
  return null;
}

function setCertain(
  probMap: Map<string, number>,
  bandMap: Map<string, ProbabilityBand>,
  key: string,
  value: 0 | 1
) {
  probMap.set(key, value);
  bandMap.set(key, { lower: value, upper: value });
}

function widenBand(bandMap: Map<string, ProbabilityBand>, key: string, center: number, margin: number) {
  const current = bandMap.get(key) ?? { lower: center, upper: center };
  bandMap.set(key, {
    lower: clamp01(Math.min(current.lower, center - margin)),
    upper: clamp01(Math.max(current.upper, center + margin)),
  });
}

function formatBand(band: ProbabilityBand) {
  return `${(band.lower * 100).toFixed(0)}–${(band.upper * 100).toFixed(0)}%`;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}
