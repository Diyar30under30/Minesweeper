export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rewardCoins: number;
  category: 'wins' | 'speed' | 'skill' | 'streak' | 'daily' | 'special';
  check: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  totalWins: number;
  totalLosses: number;
  currentStreak: number;
  bestStreak: number;
  bestTimes: Record<string, number>; // difficulty -> seconds
  difficulty: string;
  result: 'won' | 'lost';
  duration: number; // seconds
  cellsRevealed: number;
  totalSafe: number;
  minesTotal: number;
  flagsPlaced: number;
  isDailyCompleted: boolean;
  isBlitz: boolean;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: number;
  coinsAwarded: number;
}

const STORAGE_KEY = 'mindsweeper_achievements';

export const ACHIEVEMENTS: Achievement[] = [
  // Wins
  {
    id: 'first_win',
    name: 'First Victory',
    description: 'Win your first game',
    icon: '🏆',
    rewardCoins: 50,
    category: 'wins',
    check: ctx => ctx.result === 'won' && ctx.totalWins === 1,
  },
  {
    id: 'wins_10',
    name: 'Getting Started',
    description: 'Win 10 games',
    icon: '⭐',
    rewardCoins: 100,
    category: 'wins',
    check: ctx => ctx.result === 'won' && ctx.totalWins === 10,
  },
  {
    id: 'wins_50',
    name: 'Veteran Sweeper',
    description: 'Win 50 games',
    icon: '🌟',
    rewardCoins: 300,
    category: 'wins',
    check: ctx => ctx.result === 'won' && ctx.totalWins === 50,
  },
  {
    id: 'wins_100',
    name: 'Century Club',
    description: 'Win 100 games',
    icon: '💯',
    rewardCoins: 500,
    category: 'wins',
    check: ctx => ctx.result === 'won' && ctx.totalWins === 100,
  },
  // Difficulty
  {
    id: 'beat_intermediate',
    name: 'Stepping Up',
    description: 'Win an Intermediate game',
    icon: '🎯',
    rewardCoins: 100,
    category: 'wins',
    check: ctx => ctx.result === 'won' && ctx.difficulty === 'intermediate',
  },
  {
    id: 'beat_expert',
    name: 'Expert Defuser',
    description: 'Win an Expert game',
    icon: '💣',
    rewardCoins: 250,
    category: 'wins',
    check: ctx => ctx.result === 'won' && ctx.difficulty === 'expert',
  },
  // Speed
  {
    id: 'speed_beginner_30',
    name: 'Speed Demon',
    description: 'Win Beginner in under 30 seconds',
    icon: '⚡',
    rewardCoins: 150,
    category: 'speed',
    check: ctx => ctx.result === 'won' && ctx.difficulty === 'beginner' && ctx.duration <= 30,
  },
  {
    id: 'speed_beginner_15',
    name: 'Lightning Sweeper',
    description: 'Win Beginner in under 15 seconds',
    icon: '🌩️',
    rewardCoins: 400,
    category: 'speed',
    check: ctx => ctx.result === 'won' && ctx.difficulty === 'beginner' && ctx.duration <= 15,
  },
  {
    id: 'speed_intermediate_120',
    name: 'Quick Draw',
    description: 'Win Intermediate in under 2 minutes',
    icon: '🎯',
    rewardCoins: 200,
    category: 'speed',
    check: ctx => ctx.result === 'won' && ctx.difficulty === 'intermediate' && ctx.duration <= 120,
  },
  // Skill
  {
    id: 'perfect_beginner',
    name: 'Perfect Game',
    description: 'Win Beginner without placing a single flag',
    icon: '🎖️',
    rewardCoins: 300,
    category: 'skill',
    check: ctx => ctx.result === 'won' && ctx.difficulty === 'beginner' && ctx.flagsPlaced === 0,
  },
  {
    id: 'full_clear',
    name: 'Full Clear',
    description: 'Reveal every safe cell in a game',
    icon: '🧹',
    rewardCoins: 100,
    category: 'skill',
    check: ctx => ctx.result === 'won' && ctx.cellsRevealed === ctx.totalSafe,
  },
  {
    id: 'flag_master',
    name: 'Flag Master',
    description: 'Place flags on all mines in a game before winning',
    icon: '🚩',
    rewardCoins: 150,
    category: 'skill',
    check: ctx => ctx.result === 'won' && ctx.flagsPlaced === ctx.minesTotal,
  },
  // Streaks
  {
    id: 'streak_3',
    name: 'Hot Streak',
    description: 'Win 3 games in a row',
    icon: '🔥',
    rewardCoins: 100,
    category: 'streak',
    check: ctx => ctx.result === 'won' && ctx.currentStreak === 3,
  },
  {
    id: 'streak_5',
    name: 'On Fire',
    description: 'Win 5 games in a row',
    icon: '🔥🔥',
    rewardCoins: 200,
    category: 'streak',
    check: ctx => ctx.result === 'won' && ctx.currentStreak === 5,
  },
  {
    id: 'streak_10',
    name: 'Unstoppable',
    description: 'Win 10 games in a row',
    icon: '💥',
    rewardCoins: 500,
    category: 'streak',
    check: ctx => ctx.result === 'won' && ctx.currentStreak === 10,
  },
  // Daily
  {
    id: 'daily_first',
    name: 'Daily Devotion',
    description: 'Complete your first Daily Challenge',
    icon: '📅',
    rewardCoins: 100,
    category: 'daily',
    check: ctx => ctx.isDailyCompleted,
  },
  // Special
  {
    id: 'survived_expert',
    name: 'Brave Fool',
    description: 'Play an Expert game (win or lose)',
    icon: '🎲',
    rewardCoins: 50,
    category: 'special',
    check: ctx => ctx.difficulty === 'expert',
  },
  {
    id: 'blitz_master',
    name: 'Blitz Master',
    description: 'Complete a Blitz game with score over 300',
    icon: '⚡',
    rewardCoins: 200,
    category: 'special',
    check: ctx => ctx.isBlitz && ctx.result === 'won',
  },
  {
    id: 'comeback',
    name: 'Never Give Up',
    description: 'Win a game after losing 3 or more in a row',
    icon: '💪',
    rewardCoins: 150,
    category: 'special',
    check: ctx => ctx.result === 'won' && ctx.currentStreak === 1 && ctx.totalLosses >= 3,
  },
];

export function getUnlockedAchievements(): UnlockedAchievement[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UnlockedAchievement[]) : [];
  } catch {
    return [];
  }
}

function saveUnlocked(unlocked: UnlockedAchievement[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked));
}

export function checkAndUnlockAchievements(ctx: AchievementContext): Achievement[] {
  const existing = getUnlockedAchievements();
  const existingIds = new Set(existing.map(u => u.id));
  const newlyUnlocked: Achievement[] = [];

  for (const ach of ACHIEVEMENTS) {
    if (existingIds.has(ach.id)) continue;
    if (ach.check(ctx)) {
      newlyUnlocked.push(ach);
      existing.push({ id: ach.id, unlockedAt: Date.now(), coinsAwarded: ach.rewardCoins });
      existingIds.add(ach.id);
    }
  }

  if (newlyUnlocked.length > 0) saveUnlocked(existing);
  return newlyUnlocked;
}

export function resetAchievements(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

