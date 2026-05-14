'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getEquippedSkin, getOwnedSkins, equipSkin as persistEquip, addOwnedSkin, spendCoins, getCoins, addCoins } from '@/lib/coins';
import { getSkin } from '@/lib/skins';

interface SkinCtx {
  equippedSkinId: string;
  ownedSkinIds: string[];
  coins: number;
  equipSkin: (id: string) => void;
  purchaseSkin: (id: string, priceCoins: number) => boolean;
  addCoinsToWallet: (amount: number) => void;
}

const SkinContext = createContext<SkinCtx>({
  equippedSkinId: 'classic',
  ownedSkinIds: ['classic'],
  coins: 0,
  equipSkin: () => {},
  purchaseSkin: () => false,
  addCoinsToWallet: () => {},
});

export function useSkin() {
  return useContext(SkinContext);
}

export function SkinProvider({ children }: { children: React.ReactNode }) {
  const [equippedSkinId, setEquippedSkinId] = useState('classic');
  const [ownedSkinIds, setOwnedSkinIds] = useState<string[]>(['classic']);
  const [coins, setCoins] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const eq = getEquippedSkin();
    const owned = getOwnedSkins();
    const c = getCoins();
    setEquippedSkinId(eq);
    setOwnedSkinIds(owned);
    setCoins(c);
    applyDataSkin(eq);
  }, []);

  function applyDataSkin(id: string) {
    const skin = getSkin(id);
    const root = document.documentElement;
    if (skin.cssClass) {
      root.setAttribute('data-skin', skin.cssClass);
    } else {
      root.removeAttribute('data-skin');
    }
  }

  function equipSkin(id: string) {
    if (!ownedSkinIds.includes(id)) return;
    setEquippedSkinId(id);
    persistEquip(id);
    applyDataSkin(id);
  }

  function purchaseSkin(id: string, priceCoins: number): boolean {
    if (ownedSkinIds.includes(id)) {
      equipSkin(id);
      return true;
    }
    const ok = spendCoins(priceCoins);
    if (!ok) return false;
    addOwnedSkin(id);
    setOwnedSkinIds(prev => [...prev, id]);
    setCoins(getCoins());
    equipSkin(id);
    return true;
  }

  function addCoinsToWallet(amount: number) {
    addCoins(amount);
    setCoins(getCoins());
  }

  if (!mounted) return <>{children}</>;

  return (
    <SkinContext.Provider value={{ equippedSkinId, ownedSkinIds, coins, equipSkin, purchaseSkin, addCoinsToWallet }}>
      {children}
    </SkinContext.Provider>
  );
}
