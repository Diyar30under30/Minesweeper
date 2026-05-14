const COINS_KEY = 'ms_coins';
const EQUIPPED_SKIN_KEY = 'ms_skin';
const OWNED_SKINS_KEY = 'ms_owned_skins';

export function getCoins(): number {
  if (typeof window === 'undefined') return 0;
  return parseInt(localStorage.getItem(COINS_KEY) ?? '0', 10);
}

export function addCoins(amount: number): number {
  const current = getCoins();
  const next = current + amount;
  localStorage.setItem(COINS_KEY, String(next));
  return next;
}

export function spendCoins(amount: number): boolean {
  const current = getCoins();
  if (current < amount) return false;
  localStorage.setItem(COINS_KEY, String(current - amount));
  return true;
}

export function getOwnedSkins(): string[] {
  if (typeof window === 'undefined') return ['classic'];
  try {
    const raw = localStorage.getItem(OWNED_SKINS_KEY);
    if (!raw) return ['classic'];
    return JSON.parse(raw) as string[];
  } catch {
    return ['classic'];
  }
}

export function addOwnedSkin(skinId: string): void {
  const owned = getOwnedSkins();
  if (!owned.includes(skinId)) {
    owned.push(skinId);
    localStorage.setItem(OWNED_SKINS_KEY, JSON.stringify(owned));
  }
}

export function getEquippedSkin(): string {
  if (typeof window === 'undefined') return 'classic';
  return localStorage.getItem(EQUIPPED_SKIN_KEY) ?? 'classic';
}

export function equipSkin(skinId: string): void {
  localStorage.setItem(EQUIPPED_SKIN_KEY, skinId);
}

export function coinsForResult(result: 'won' | 'lost', difficulty: string): number {
  if (result === 'lost') return 5;
  const base: Record<string, number> = {
    beginner: 20,
    intermediate: 50,
    expert: 100,
    daily: 150,
    blitz: 30,
  };
  return base[difficulty] ?? 20;
}
