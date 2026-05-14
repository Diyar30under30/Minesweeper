import { seededRandom } from './game';

// Convert date string YYYY-MM-DD to a numeric seed
export function dateSeed(date: string): number {
  // Simple hash: multiply digits
  const digits = date.replace(/-/g, '');
  let hash = 0;
  for (let i = 0; i < digits.length; i++) {
    hash = ((hash * 31) + parseInt(digits[i])) | 0;
  }
  return Math.abs(hash) || 42;
}

export function getDailyConfig(date: string) {
  return { rows: 16, cols: 16, mines: 40, name: 'Daily Challenge', date };
}

export function getDailyRng(date: string) {
  return seededRandom(dateSeed(date));
}
