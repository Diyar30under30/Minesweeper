export type OAuthProvider = 'google' | 'github';

export interface PrivacySettings {
  hideStats: boolean;
  hideCity: boolean;
}

export interface UserProfile {
  id: string;
  email?: string;
  displayName: string;
  avatarUrl?: string;
  city?: string;
  emailVerified: boolean;
  isGuest: boolean;
  privacy: PrivacySettings;
  coins: number;
  ownedSkinIds: string[];
  theme: 'light' | 'dark' | 'high-contrast';
}

const PROFILE_KEY = 'ms_profile';
const GUEST_PROGRESS_KEY = 'ms_guest_progress';

export function getStoredProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: UserProfile) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function createGuestProfile(): UserProfile {
  return {
    id: `guest_${crypto.randomUUID()}`,
    displayName: 'Guest player',
    emailVerified: false,
    isGuest: true,
    privacy: { hideStats: false, hideCity: false },
    coins: 0,
    ownedSkinIds: ['classic'],
    theme: 'light',
  };
}

export function snapshotGuestProgress() {
  if (typeof window === 'undefined') return;
  const progress = {
    stats: localStorage.getItem('mindsweeper_stats'),
    coins: localStorage.getItem('ms_coins'),
    ownedSkins: localStorage.getItem('ms_owned_skins'),
    equippedSkin: localStorage.getItem('ms_skin'),
  };
  localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
}

export function hasGuestProgressToMerge() {
  if (typeof window === 'undefined') return false;
  return Boolean(localStorage.getItem(GUEST_PROGRESS_KEY) || localStorage.getItem('mindsweeper_stats'));
}

export function mergeGuestProgressIntoProfile(profile: UserProfile): UserProfile {
  if (typeof window === 'undefined') return profile;

  const owned = new Set(profile.ownedSkinIds);
  try {
    const guestOwned = JSON.parse(localStorage.getItem('ms_owned_skins') ?? '[]') as string[];
    guestOwned.forEach(id => owned.add(id));
  } catch {
    owned.add('classic');
  }

  const guestCoins = Number.parseInt(localStorage.getItem('ms_coins') ?? '0', 10) || 0;
  const merged = {
    ...profile,
    coins: Math.max(profile.coins, guestCoins),
    ownedSkinIds: [...owned],
    isGuest: false,
  };
  saveStoredProfile(merged);
  localStorage.removeItem(GUEST_PROGRESS_KEY);
  return merged;
}

export async function detectCityByIp(): Promise<string | null> {
  try {
    const response = await fetch('https://ipapi.co/json/');
    if (!response.ok) return null;
    const data = await response.json() as { city?: string };
    return data.city ?? null;
  } catch {
    return null;
  }
}
