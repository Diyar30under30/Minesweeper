'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check, X, Zap, Crown, Star, Brain, Users, ShoppingBag,
  BarChart2, Volume2, CreditCard, Shield,
} from 'lucide-react';
import clsx from 'clsx';
import { SUBSCRIPTION_PLANS, getSubscriptionStatus, previewUpgrade, PlanId } from '@/lib/subscription';

const PRO_FEATURES = [
  { icon: Brain, title: 'AI Coach Pro', desc: 'Voice hints, expert mode analysis, post-game replay' },
  { icon: Users, title: 'Multiplayer', desc: 'Duels, battle royale, and co-op with real players' },
  { icon: ShoppingBag, title: 'Exclusive Skins', desc: 'Cyberpunk, Space and more — only for Pro subscribers' },
  { icon: BarChart2, title: 'Advanced Stats', desc: 'Win trends, heatmaps, improvement over time' },
  { icon: Volume2, title: 'Sound Packs', desc: 'Retro arcade sounds and custom audio themes' },
  { icon: Crown, title: 'Tournaments', desc: 'Pro-only events with exclusive rewards and prizes' },
];

const COMPARISON = [
  { feature: 'AI Coach hints per day', free: '3', pro: 'Unlimited', proPlus: 'Unlimited' },
  { feature: 'AI voice hints', free: false, pro: true, proPlus: true },
  { feature: 'Multiplayer (duels, co-op)', free: false, pro: true, proPlus: true },
  { feature: 'Daily Challenge', free: true, pro: true, proPlus: true },
  { feature: 'Basic skins', free: true, pro: true, proPlus: true },
  { feature: 'Exclusive skins (Cyberpunk, Space)', free: false, pro: true, proPlus: true },
  { feature: 'Ads', free: 'Banner', pro: false, proPlus: false },
  { feature: 'Clan membership', free: false, pro: true, proPlus: true },
  { feature: 'Expert AI post-game analysis', free: false, pro: true, proPlus: true },
  { feature: 'Super skin + early access', free: false, pro: false, proPlus: true },
  { feature: 'Priority support', free: false, pro: false, proPlus: true },
];

const FAQ = [
  {
    q: 'When does the free trial end?',
    a: 'Your 7-day trial starts when you click "Start Trial". You won\'t be charged until day 8. Cancel any time before that.',
  },
  {
    q: 'How does billing work?',
    a: 'We use Stripe for all payments. Your card is stored securely by Stripe — we never see your card number. Billing is monthly.',
  },
  {
    q: 'Can I switch plans?',
    a: 'Yes — upgrade or downgrade any time from the Customer Portal. Changes take effect at the next billing cycle.',
  },
  {
    q: 'What happens to my data if I cancel?',
    a: 'Your stats, achievements, and coins are kept forever. You lose access to Pro features but keep free skins you owned.',
  },
];

export default function SubscriptionPage() {
  const [status, setStatus] = useState(() => getSubscriptionStatus());
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  function handleUpgrade(planId: PlanId) {
    if (planId === 'free') return;
    // In production: redirect to Stripe Checkout
    // window.location.href = `/api/stripe/checkout?plan=${planId}`
    setStatus(previewUpgrade(planId));
  }

  function formatDate(value: string | null) {
    return value ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(value)) : '–';
  }

  function renderCell(value: string | boolean) {
    if (typeof value === 'boolean') {
      return value
        ? <Check className="w-4 h-4 text-green-500 mx-auto" />
        : <X className="w-4 h-4 text-[var(--fg-muted)] mx-auto opacity-40" />;
    }
    return <span className="text-xs font-medium text-[var(--fg)]">{value}</span>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-sm font-medium mb-4">
          <Zap className="w-4 h-4" />
          Upgrade to Pro
        </div>
        <h1 className="text-3xl font-bold text-[var(--fg)]">Level up your Minesweeper</h1>
        <p className="text-[var(--fg-muted)] mt-2 max-w-md mx-auto text-sm">
          Unlock AI coaching, multiplayer, exclusive skins, and advanced analytics.
        </p>
      </div>

      {/* Current plan status */}
      <div className="mb-6 p-4 rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/30">
        <p className="text-sm font-semibold text-purple-800 dark:text-purple-200">
          Current plan: <span className="uppercase">{status.plan}</span>
          {status.isTrialing && ' (trial active)'}
        </p>
        {status.plan !== 'free' && (
          <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5">
            Pro active until {formatDate(status.expiresAt)}
            {status.trialEndsAt && ` · Trial ends ${formatDate(status.trialEndsAt)}`}
          </p>
        )}
        <p className="text-xs text-purple-500 dark:text-purple-400 mt-1">
          Production: managed by Stripe webhooks (checkout.session.completed → Supabase profiles.is_pro)
        </p>
      </div>

      {/* Plans grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {SUBSCRIPTION_PLANS.map(plan => {
          const paid = plan.id !== 'free';
          const isCurrent = status.plan === plan.id;
          const isPro = plan.id === 'pro';
          const isProPlus = plan.id === 'pro-plus';
          return (
            <motion.div
              key={plan.id}
              whileHover={{ y: -3 }}
              className={clsx(
                'rounded-2xl border-2 p-5 bg-[var(--card)] relative',
                isPro && 'border-purple-500 shadow-lg shadow-purple-500/20',
                isProPlus && 'border-yellow-500 shadow-lg shadow-yellow-500/20',
                !paid && 'border-[var(--border)]',
              )}
            >
              {paid && (
                <div className={clsx(
                  'absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-bold text-white',
                  isPro ? 'bg-gradient-to-r from-purple-600 to-blue-500' : 'bg-gradient-to-r from-yellow-500 to-orange-500',
                )}>
                  {isPro ? '★ Most Popular' : '♛ Ultimate'}
                </div>
              )}

              <div className="mb-4">
                <h2 className="text-lg font-bold text-[var(--fg)]">{plan.name}</h2>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-2xl font-bold text-[var(--fg)]">{plan.price}</span>
                  {paid && <span className="text-xs text-[var(--fg-muted)]">/month</span>}
                </div>
                {plan.trialDays && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">✓ {plan.trialDays}-day free trial</p>
                )}
              </div>

              <ul className="space-y-1.5 mb-5">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs text-[var(--fg)]">
                    <Check className="w-3.5 h-3.5 text-green-500 mt-0.5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => handleUpgrade(plan.id)}
                disabled={!paid || isCurrent}
                className={clsx(
                  'w-full py-2.5 rounded-xl font-bold text-sm transition-all',
                  !paid || isCurrent
                    ? 'border border-[var(--border)] text-[var(--fg-muted)] cursor-default'
                    : isPro
                      ? 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:from-purple-700 hover:to-blue-600 shadow-lg shadow-purple-500/30'
                      : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600',
                )}
              >
                {isCurrent ? 'Current Plan' : paid ? 'Start 7-day Free Trial' : 'Current Plan (Free)'}
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      {/* Comparison table */}
      <div className="mb-10 overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-xs min-w-[480px]">
          <thead>
            <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border)]">
              <th className="text-left px-4 py-3 font-semibold text-[var(--fg)]">Feature</th>
              <th className="text-center px-3 py-3 font-semibold text-[var(--fg-muted)]">Free</th>
              <th className="text-center px-3 py-3 font-semibold text-purple-600 dark:text-purple-400">Pro</th>
              <th className="text-center px-3 py-3 font-semibold text-yellow-600 dark:text-yellow-400">Pro+</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row, i) => (
              <tr
                key={row.feature}
                className={clsx(
                  'border-b border-[var(--border)] last:border-0',
                  i % 2 === 0 ? 'bg-[var(--card)]' : 'bg-[var(--bg-secondary)]/40',
                )}
              >
                <td className="px-4 py-2.5 text-[var(--fg)]">{row.feature}</td>
                <td className="px-3 py-2.5 text-center">{renderCell(row.free)}</td>
                <td className="px-3 py-2.5 text-center">{renderCell(row.pro)}</td>
                <td className="px-3 py-2.5 text-center">{renderCell(row.proPlus)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Feature highlights */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-[var(--fg)] text-center mb-5">What you get with Pro</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRO_FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-3 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <div className="w-9 h-9 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="font-semibold text-sm text-[var(--fg)]">{title}</p>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust badges */}
      <div className="flex flex-wrap justify-center gap-4 mb-8 text-xs text-[var(--fg-muted)]">
        <div className="flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-green-500" />
          Secured by Stripe
        </div>
        <div className="flex items-center gap-1.5">
          <CreditCard className="w-4 h-4 text-blue-500" />
          Cancel any time
        </div>
        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 text-yellow-500" />
          7-day free trial
        </div>
      </div>

      {/* FAQ */}
      <div className="space-y-2 mb-6">
        <h2 className="text-lg font-bold text-[var(--fg)] mb-3">Frequently Asked Questions</h2>
        {FAQ.map((item, i) => (
          <div
            key={i}
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden"
          >
            <button
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--fg)] hover:bg-[var(--card-hover)] transition-colors"
            >
              {item.q}
              <span className="text-[var(--fg-muted)] ml-2">{openFaq === i ? '−' : '+'}</span>
            </button>
            {openFaq === i && (
              <div className="px-4 pb-3 text-xs text-[var(--fg-muted)]">{item.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
