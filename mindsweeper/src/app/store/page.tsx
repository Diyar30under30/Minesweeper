'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSkin } from '@/contexts/SkinContext';
import { SKINS, Skin } from '@/lib/skins';
import { Coins, Check, Lock, ShoppingBag, Sparkles } from 'lucide-react';
import clsx from 'clsx';

export default function StorePage() {
  const { equippedSkinId, ownedSkinIds, coins, purchaseSkin, equipSkin } = useSkin();
  const [notification, setNotification] = useState<string | null>(null);

  function notify(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  }

  function handleAction(skin: Skin) {
    if (equippedSkinId === skin.id) return;
    if (ownedSkinIds.includes(skin.id)) {
      equipSkin(skin.id);
      notify(`Equipped "${skin.name}"!`);
      return;
    }
    const ok = purchaseSkin(skin.id, skin.priceCoins);
    if (ok) {
      notify(`Purchased and equipped "${skin.name}"! 🎉`);
    } else {
      notify(`Not enough coins. You need ${skin.priceCoins} coins.`);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-purple-500" />
            Skin Store
          </h1>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Customise your board with unique themes
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <Coins className="w-5 h-5 text-yellow-500" />
          <span className="font-bold text-lg text-yellow-600 dark:text-yellow-400">{coins}</span>
          <span className="text-xs text-[var(--fg-muted)]">coins</span>
        </div>
      </div>

      {/* How to earn coins */}
      <div className="mb-6 p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--fg-muted)]">
        <Sparkles className="w-4 h-4 inline mr-1.5 text-yellow-500" />
        Earn coins by playing: Win Beginner (+20), Medium (+50), Expert (+100), Daily (+150), Blitz (+30). Losses still earn +5.
      </div>

      {/* Skin grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SKINS.map(skin => {
          const owned = ownedSkinIds.includes(skin.id);
          const equipped = equippedSkinId === skin.id;
          const { cell, revealed, flag, mine } = skin.previewColors;

          return (
            <motion.div
              key={skin.id}
              whileHover={{ y: -2 }}
              className={clsx(
                'rounded-xl border-2 p-4 bg-[var(--card)] transition-colors',
                equipped
                  ? 'border-purple-500 shadow-lg shadow-purple-500/20'
                  : 'border-[var(--border)] hover:border-purple-300'
              )}
            >
              {/* Preview grid */}
              <div className="grid grid-cols-4 gap-0.5 mb-3" style={{ background: revealed }}>
                {Array.from({ length: 16 }).map((_, i) => {
                  const isCellHidden = i % 5 !== 0;
                  const isMineCell = i === 5;
                  const isFlagCell = i === 10;
                  return (
                    <div
                      key={i}
                      className="w-8 h-8 flex items-center justify-center text-sm font-bold border"
                      style={{
                        background: isCellHidden ? cell : revealed,
                        borderColor: 'rgba(128,128,128,0.3)',
                      }}
                    >
                      {isMineCell && <span style={{ color: mine }}>💣</span>}
                      {isFlagCell && <span style={{ color: flag }}>🚩</span>}
                      {!isCellHidden && !isMineCell && !isFlagCell && (
                        <span style={{ color: '#3b82f6' }}>2</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Info */}
              <div className="mb-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[var(--fg)]">{skin.name}</h3>
                  {equipped && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300">
                      Equipped
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">{skin.description}</p>
              </div>

              {/* Tags */}
              <div className="flex gap-1 mb-3 flex-wrap">
                {skin.tags.map(tag => (
                  <span
                    key={tag}
                    className={clsx(
                      'text-[10px] px-1.5 py-0.5 rounded-full font-medium',
                      tag === 'free' && 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400',
                      tag === 'pro' && 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400',
                      tag === 'seasonal' && 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400',
                      tag === 'achievement' && 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400',
                    )}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Action button */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAction(skin)}
                disabled={equipped}
                className={clsx(
                  'w-full py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-colors',
                  equipped
                    ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 cursor-default'
                    : owned
                    ? 'bg-[var(--bg-secondary)] hover:bg-[var(--card-hover)] text-[var(--fg)] border border-[var(--border)]'
                    : skin.priceCoins === 0
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 text-white'
                )}
              >
                {equipped ? (
                  <><Check className="w-4 h-4" /> Equipped</>
                ) : owned ? (
                  'Equip'
                ) : skin.priceCoins === 0 ? (
                  'Get Free'
                ) : (
                  <><Coins className="w-4 h-4" /> {skin.priceCoins} coins</>
                )}
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-purple-600 text-white text-sm font-medium shadow-lg z-50"
          >
            {notification}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
