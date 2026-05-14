export interface Skin {
  id: string;
  name: string;
  description: string;
  priceCoins: number;
  priceUsd: number | null;
  cssClass: string; // data-skin attribute value ('' = classic)
  previewColors: { cell: string; revealed: string; flag: string; mine: string };
  tags: ('free' | 'pro' | 'achievement' | 'seasonal')[];
}

export const SKINS: Skin[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'The original Minesweeper look',
    priceCoins: 0,
    priceUsd: null,
    cssClass: '',
    previewColors: { cell: '#c0c0c0', revealed: '#e8e8e8', flag: '#ef4444', mine: '#1a1a1a' },
    tags: ['free'],
  },
  {
    id: 'dark-forest',
    name: 'Dark Forest',
    description: 'Deep greens, wooden flags, mossy mines',
    priceCoins: 500,
    priceUsd: 0.99,
    cssClass: 'dark-forest',
    previewColors: { cell: '#1a3a1a', revealed: '#0f2010', flag: '#a3e635', mine: '#6b4226' },
    tags: [],
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    description: 'Neon grids, glitch digits, hologram flags',
    priceCoins: 1500,
    priceUsd: 2.99,
    cssClass: 'cyberpunk',
    previewColors: { cell: '#1a0033', revealed: '#0d0020', flag: '#00ffff', mine: '#ff00ff' },
    tags: ['pro'],
  },
  {
    id: 'space',
    name: 'Space',
    description: 'Starfield cells, black-hole mines, constellation numbers',
    priceCoins: 2000,
    priceUsd: 3.99,
    cssClass: 'space',
    previewColors: { cell: '#0a0a2e', revealed: '#050515', flag: '#60a5fa', mine: '#1e1b4b' },
    tags: ['pro'],
  },
  {
    id: 'pixel',
    name: 'Pixel Art',
    description: 'Minecraft-style block aesthetic',
    priceCoins: 800,
    priceUsd: null,
    cssClass: 'pixel',
    previewColors: { cell: '#5a8a5a', revealed: '#3a5a3a', flag: '#ef4444', mine: '#1c1c1c' },
    tags: [],
  },
  {
    id: 'holiday',
    name: 'Holiday',
    description: 'Festive gifts, snowflake mines, tree flags',
    priceCoins: 1000,
    priceUsd: 1.99,
    cssClass: 'holiday',
    previewColors: { cell: '#1a4731', revealed: '#0f2b1e', flag: '#f59e0b', mine: '#dc2626' },
    tags: ['seasonal'],
  },
];

export function getSkin(id: string): Skin {
  return SKINS.find(s => s.id === id) ?? SKINS[0];
}
