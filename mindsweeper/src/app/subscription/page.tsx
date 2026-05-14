'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Zap, Crown, Star, Brain, Users, ShoppingBag, BarChart2, Volume2 } from 'lucide-react';
import clsx from 'clsx';
import { SUBSCRIPTION_PLANS, getSubscriptionStatus, previewUpgrade, PlanId } from '@/lib/subscription';

const PRO_FEATURES = [
  { icon: Brain, title: 'AI Coach Pro', desc: 'Voice hints, expert mode analysis, post-game replay' },
  { icon: Users, title: 'Multiplayer', desc: 'Duels, battle royale, and co-op with real players' },
  { icon: ShoppingBag, title: 'Exclusive Skins', desc: 'Cyberpunk, Space and more — only for Pro subscribers' },
  { icon: BarChart2, title: 'Advanced Stats', desc: 'Win trends, heatmaps, improvement over time' },
  { icon: Volume2, title: 'Sound Packs', desc: 'Retro arcade sounds, custom cursor' },
  { icon: Crown, title: 'Tournaments', desc: 'Pro-only events with exclusive rewards' },
];

export default function SubscriptionPage() {
  const [status, setStatus] = useState(() => getSubscriptionStatus());

  function handleUpgrade(planId: PlanId) {
    if (planId === 'free') return;
    setStatus(previewUpgrade(planId));
  }

  function formatDate(value: string | null) {
    return value ? new Intl.DateTimeFormat('en-US').format(new Date(value)) : 'not active';
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-sm font-medium mb-4">
          <Zap className="w-4 h-4" />
          Upgrade to Pro
        </div>
        <h1 className="text-3xl font-bold text-[var(--fg)]">
          Level up your Minesweeper
        </h1>
        <p className="text-[var(--fg-muted)] mt-2 max-w-md mx-auto">
          Unlock AI-powered coaching, multiplayer matches, exclusive skins, and advanced analytics.
        </p>
      </div>

      <div className="mb-6 p-4 rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/30 text-sm text-purple-800 dark:text-purple-200">
        <p className="font-semibold">Current status: {status.plan.toUpperCase()}</p>
        <p>Pro active until: {formatDate(status.expiresAt)} · Trial ends: {formatDate(status.trialEndsAt)}</p>
        <p className="text-xs mt-1">In production this state is written by Stripe webhooks (checkout.session.completed) and a daily Supabase cron downgrades expired plans.</p>
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {SUBSCRIPTION_PLANS.map(plan => {
          const paid = plan.id !== 'free';
          const isCurrent = status.plan === plan.id;
          return (
          <motion.div
            key={plan.id}
            whileHover={{ y: -3 }}
            className={clsx(
              'rounded-2xl border-2 p-5 bg-[var(--card)] relative',
              plan.id === 'pro' && 'border-purple-500 shadow-lg shadow-purple-500/20',
              plan.id === 'pro-plus' && 'border-yellow-500 shadow-lg shadow-yellow-500/20',
              plan.id === 'free' && 'border-[var(--border)]'
            )}
          >
            {plan.id !== 'free' && (
              <div className={clsx('absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white', plan.id === 'pro' ? 'bg-gradient-to-r from-purple-600 to-blue-500' : 'bg-gradient-to-r from-yellow-500 to-orange-500')}>
                {plan.id === 'pro' ? 'Most Popular' : 'Ultimate'}
              </div>
            )}

            <div className="mb-4">
              <h2 className="text-lg font-bold text-[var(--fg)]">{plan.name}</h2>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-[var(--fg)]">{plan.price}</span>
              </div>
              {plan.trialDays && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">{plan.trialDays}-day free trial</p>
              )}
            </div>

            <ul className="space-y-1.5 mb-5">
              {plan.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-[var(--fg)]">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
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
                  : plan.id === 'pro'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:from-purple-700 hover:to-blue-600'
                    : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600'
              )}
            >
              {isCurrent ? 'Current Plan' : paid ? 'Start 7-day Free Trial' : 'Free Plan'}
            </motion.button>
          </motion.div>
        );})}
      </div>

      {/* Feature highlights */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-[var(--fg)] text-center mb-6">What you get with Pro</h2>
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

      {/* FAQ teaser */}
      <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-center">
        <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
        <p className="text-sm font-semibold text-[var(--fg)]">7-day free trial on all paid plans</p>
        <p className="text-xs text-[var(--fg-muted)] mt-1">
          Cancel anytime. No charge until the trial ends. Powered by Stripe.
        </p>
      </div>
    </div>
  );
}
