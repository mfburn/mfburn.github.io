// Встроенные и пользовательские палитры
import { paletteColor } from './helpers';

export interface Palette {
  id: string;
  name: string;
  colors: string[];
  builtin?: boolean;
}

export const BUILTIN_PALETTES: Palette[] = [
  { id: 'fire', name: 'Fire', colors: ['#fff6cc', '#ffd24d', '#ff7a1a', '#d41e00', '#4a0a00'], builtin: true },
  { id: 'ice', name: 'Ice', colors: ['#ffffff', '#c8f4ff', '#6fd2ff', '#2b7fff', '#0a2a6b'], builtin: true },
  { id: 'poison', name: 'Poison', colors: ['#efff9e', '#a4e635', '#4d9a00', '#1f5c00', '#0b2400'], builtin: true },
  { id: 'magic', name: 'Magic', colors: ['#ffe9ff', '#e08cff', '#9d4edd', '#5a189a', '#240046'], builtin: true },
  { id: 'blood', name: 'Blood', colors: ['#ffb3ab', '#ff5252', '#c81e1e', '#7f0e0e', '#3d0505'], builtin: true },
  { id: 'electric', name: 'Electric', colors: ['#ffffff', '#fdfd96', '#5ee7ff', '#2b6bff', '#101c5c'], builtin: true },
  { id: 'holy', name: 'Holy', colors: ['#ffffff', '#fff3b0', '#ffd60a', '#ff9e00', '#7a4a00'], builtin: true },
  { id: 'shadow', name: 'Shadow', colors: ['#cfc6e8', '#8f7bbd', '#52427e', '#2a2140', '#0d0a17'], builtin: true },
  { id: 'nature', name: 'Nature', colors: ['#f4ffd6', '#b8e356', '#5c9a28', '#2f5c14', '#122b06'], builtin: true },
  { id: 'water', name: 'Water', colors: ['#eafcff', '#9be7ff', '#38b6e3', '#1269a8', '#062a4a'], builtin: true },
];

export function samplePalette(colors: string[], t: number): string {
  const [r, g, b] = paletteColor(colors, t);
  const p = (x: number) => Math.round(x).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`;
}
