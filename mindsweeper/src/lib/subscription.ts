export type PlanId = 'free' | 'pro' | 'pro-plus';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  price: string;
  features: string[];
  stripePriceLookupKey?: string;
  trialDays?: number;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    features: ['Banner ads', '3 AI hints per day', 'Solo play', 'Basic skins'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$4.99/mo or $39.99/year',
    features: ['No ads', 'Unlimited AI + voice hints', 'Multiplayer', 'Exclusive skins', 'Clans', 'Advanced stats'],
    stripePriceLookupKey: 'mindsweeper_pro_monthly',
    trialDays: 7,
  },
  {
    id: 'pro-plus',
    name: 'Pro+',
    price: '$9.99/mo',
    features: ['Everything in Pro', 'Priority support', 'Private tournaments', 'Custom super-skin', 'Early access'],
    stripePriceLookupKey: 'mindsweeper_pro_plus_monthly',
    trialDays: 7,
  },
];

export interface SubscriptionStatus {
  plan: PlanId;
  isPro: boolean;
  isTrialing: boolean;
  expiresAt: string | null;
  trialEndsAt: string | null;
}

const SUBSCRIPTION_KEY = 'ms_subscription_status';

export function getSubscriptionStatus(): SubscriptionStatus {
  if (typeof window === 'undefined') return { plan: 'free', isPro: false, isTrialing: false, expiresAt: null, trialEndsAt: null };
  try {
    const raw = localStorage.getItem(SUBSCRIPTION_KEY);
    if (!raw) return { plan: 'free', isPro: false, isTrialing: false, expiresAt: null, trialEndsAt: null };
    const parsed = JSON.parse(raw) as SubscriptionStatus;
    const isTrialing = Boolean(
      parsed.trialEndsAt && new Date(parsed.trialEndsAt) > new Date(),
    );
    return { ...parsed, isTrialing };
  } catch {
    return { plan: 'free', isPro: false, isTrialing: false, expiresAt: null, trialEndsAt: null };
  }
}

export function previewUpgrade(plan: Exclude<PlanId, 'free'>): SubscriptionStatus {
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setMonth(expiresAt.getMonth() + 1);
  const trialEndsAt = new Date(now);
  trialEndsAt.setDate(trialEndsAt.getDate() + 7);

  const status: SubscriptionStatus = {
    plan,
    isPro: true,
    isTrialing: true,
    expiresAt: expiresAt.toISOString(),
    trialEndsAt: trialEndsAt.toISOString(),
  };
  localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(status));
  return status;
}
