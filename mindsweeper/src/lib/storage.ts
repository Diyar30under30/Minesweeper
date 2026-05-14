export interface GameRecord {
  id: string;
  difficulty: string;
  startedAt: number;
  completedAt: number;
  duration: number; // seconds
  result: 'won' | 'lost';
  boardSize: string;
  minesTotal: number;
  cellsRevealed: number;
  totalSafe: number;
}

export interface Stats {
  games: GameRecord[];
  bestTimes: Record<string, number>; // difficulty -> best seconds
  winStreak: number;
  currentStreak: number;
  totalWins: number;
  totalLosses: number;
}

const STORAGE_KEY = 'mindsweeper_stats';
const DAILY_KEY = 'mindsweeper_daily';

export function getStats(): Stats {
  if (typeof window === 'undefined') return emptyStats();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStats();
    return JSON.parse(raw) as Stats;
  } catch {
    return emptyStats();
  }
}

function emptyStats(): Stats {
  return {
    games: [],
    bestTimes: {},
    winStreak: 0,
    currentStreak: 0,
    totalWins: 0,
    totalLosses: 0,
  };
}

export function saveGameRecord(record: GameRecord): Stats {
  if (typeof window === 'undefined') return emptyStats();
  const stats = getStats();
  stats.games = [record, ...stats.games].slice(0, 100); // keep last 100

  if (record.result === 'won') {
    stats.totalWins++;
    stats.currentStreak++;
    stats.winStreak = Math.max(stats.winStreak, stats.currentStreak);
    const existing = stats.bestTimes[record.difficulty];
    if (!existing || record.duration < existing) {
      stats.bestTimes[record.difficulty] = record.duration;
    }
  } else {
    stats.totalLosses++;
    stats.currentStreak = 0;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  return stats;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  completed: boolean;
  duration?: number;
  result?: 'won' | 'lost';
}

export function getDailyRecord(date: string): DailyRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${DAILY_KEY}_${date}`);
    if (!raw) return null;
    return JSON.parse(raw) as DailyRecord;
  } catch {
    return null;
  }
}

export function saveDailyRecord(record: DailyRecord): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(`${DAILY_KEY}_${record.date}`, JSON.stringify(record));
}

export function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// Leaderboard stored locally (in a real app this would be a DB)
export interface LeaderboardEntry {
  name: string;
  time: number;
  difficulty: string;
  date: string;
}

const LEADERBOARD_KEY = 'mindsweeper_leaderboard';

export function getLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return getDefaultLeaderboard();
    return JSON.parse(raw) as LeaderboardEntry[];
  } catch {
    return getDefaultLeaderboard();
  }
}

export function addLeaderboardEntry(entry: LeaderboardEntry): void {
  if (typeof window === 'undefined') return;
  const existing = getLeaderboard();
  const updated = [...existing, entry]
    .sort((a, b) => a.time - b.time)
    .slice(0, 50);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
}

function getDefaultLeaderboard(): LeaderboardEntry[] {
  return [
    { name: 'AlmatyAce', time: 43, difficulty: 'beginner', date: '2026-05-01' },
    { name: 'SweeperPro', time: 67, difficulty: 'beginner', date: '2026-05-02' },
    { name: 'MindMaster', time: 112, difficulty: 'intermediate', date: '2026-05-03' },
    { name: 'QazaqGamer', time: 88, difficulty: 'beginner', date: '2026-05-04' },
    { name: 'TechNomad', time: 201, difficulty: 'intermediate', date: '2026-05-05' },
    { name: 'BayGamer', time: 156, difficulty: 'beginner', date: '2026-05-06' },
    { name: 'SteppeSniper', time: 344, difficulty: 'expert', date: '2026-05-07' },
    { name: 'AstanaAce', time: 298, difficulty: 'expert', date: '2026-05-08' },
  ];
}
