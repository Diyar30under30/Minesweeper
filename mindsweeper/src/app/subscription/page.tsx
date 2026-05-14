'use client';

import { motion } from 'framer-motion';
import { Check, Zap, Crown, Star, Brain, Users, ShoppingBag, BarChart2, Volume2 } from 'lucide-react';
import clsx from 'clsx';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    color: 'border-[var(--border)]',
    badgeColor: '',
    features: [
      '3 AI Coach hints/day',
      'Single-player only',
      'Basic stats',
      'Beginner & Medium difficulty',
      'Classic skin',
    ],
    missing: [
      'Ads shown',
      'No multiplayer',
      'No expert analysis',
    ],
    cta: 'Current Plan',
    ctaStyle: 'border border-[var(--border)] text-[var(--fg-muted)] cursor-default',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$4.99',
    period: '/month',
    yearlyPrice: '$39.99/year',
    color: 'border-purple-500 shadow-lg shadow-purple-500/20',
    badgeColor: 'bg-gradient-to-r from-purple-600 to-blue-500 text-white',
    badge: 'Most Popular',
    features: [
      'No ads',
      'Unlimited AI hints + voice',
      'All AI Coach modes',
      'Full multiplayer access',
      'Extended stats & charts',
      'All difficulties',
      '10 exclusive skins',
      'Create clans',
    ],
    missing: [],
    cta: 'Start 7-day Free Trial',
    ctaStyle: 'bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:from-purple-700 hover:to-blue-600',
    trialNote: 'Free for 7 days, then $4.99/month',
  },
  {
    id: 'pro_plus',
    name: 'Pro+',
    price: '$9.99',
    period: '/month',
    color: 'border-yellow-500 shadow-lg shadow-yellow-500/20',
    badgeColor: 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white',
    badge: 'Ultimate',
    features: [
      'Everything in Pro',
      'Priority support',
      'Closed tournament access',
      'Custom field design',
      'Early access to new modes',
      'Step-by-step game replay (AI)',
      'Compare vs. optimal AI play',
    ],
    missing: [],
    cta: 'Get Pro+',
    ctaStyle: 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600',
  },
];

const PRO_FEATURES = [
  { icon: Brain, title: 'AI Coach Pro', desc: 'Voice hints, expert mode analysis, post-game replay' },
  { icon: Users, title: 'Multiplayer', desc: 'Duels, battle royale, and co-op with real players' },
  { icon: ShoppingBag, title: 'Exclusive Skins', desc: 'Cyberpunk, Space and more — only for Pro subscribers' },
  { icon: BarChart2, title: 'Advanced Stats', desc: 'Win trends, heatmaps, improvement over time' },
  { icon: Volume2, title: 'Sound Packs', desc: 'Retro arcade sounds, custom cursor' },
  { icon: Crown, title: 'Tournaments', desc: 'Pro-only events with exclusive rewards' },
];

export default function SubscriptionPage() {
  function handleUpgrade(planId: string) {
    if (planId === 'free') return;
    alert(`Stripe integration ready for deployment.\n\nPlan: ${planId}\nThis would open a Stripe Checkout session for recurring billing with a 7-day free trial.`);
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

      {/* Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {PLANS.map(plan => (
          <motion.div
            key={plan.id}
            whileHover={{ y: -3 }}
            className={clsx('rounded-2xl border-2 p-5 bg-[var(--card)] relative', plan.color)}
          >
            {plan.badge && (
              <div className={clsx('absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold', plan.badgeColor)}>
                {plan.badge}
              </div>
            )}

            <div className="mb-4">
              <h2 className="text-lg font-bold text-[var(--fg)]">{plan.name}</h2>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-bold text-[var(--fg)]">{plan.price}</span>
                <span className="text-sm text-[var(--fg-muted)]">{plan.period}</span>
              </div>
              {plan.yearlyPrice && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">or {plan.yearlyPrice} (save 33%)</p>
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
              className={clsx('w-full py-2.5 rounded-xl font-bold text-sm transition-all', plan.ctaStyle)}
            >
              {plan.cta}
            </motion.button>

            {plan.trialNote && (
              <p className="text-xs text-center text-[var(--fg-muted)] mt-2">{plan.trialNote}</p>
            )}
          </motion.div>
        ))}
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
