'use client';

import { useCallback, useEffect, useState } from 'react';
import { isSoundEnabled, setSoundEnabled } from '@/lib/sound';

export function useSoundToggle() {
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
  }, []);

  const toggle = useCallback(() => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  }, [soundOn]);

  return { soundOn, toggle };
}
