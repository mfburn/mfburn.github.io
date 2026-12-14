// Стартовая библиотека пресетов (20+ готовых эффектов)
import type { EffectParams } from './types';

export interface Preset {
  id: string;
  name: string;
  effectId: string;
  params: EffectParams;
  custom?: boolean;
  createdAt?: number;
}

const P = (id: string, name: string, effectId: string, params: Partial<EffectParams>): Preset => ({
  id, name, effectId, params: params as EffectParams,
});

export const STARTER_PRESETS: Preset[] = [
  P('p-fire-slash', 'Fire Slash', 'slash', { colors: ['#fff6cc', '#ffd24d', '#ff7a1a', '#d41e00'], spread: 120, particleCount: 18, frameCount: 8, seed: 101 }),
  P('p-ice-slash', 'Frost Slash', 'slash', { colors: ['#ffffff', '#c8f4ff', '#6fd2ff', '#2b7fff'], spread: 90, particleCount: 12, frameCount: 8, seed: 102 }),
  P('p-shadow-slash', 'Shadow Slash', 'slash', { colors: ['#cfc6e8', '#8f7bbd', '#52427e', '#2a2140'], spread: 140, particleCount: 16, frameCount: 9, seed: 103 }),
  P('p-hit-flash', 'Heavy Hit', 'hit-impact', { colors: ['#ffffff', '#ffe08a', '#ff9033'], particleCount: 14, power: 1.3, frameCount: 8, seed: 201 }),
  P('p-blood-hit', 'Blood Hit', 'blood-splash', { particleCount: 34, direction: -90, spread: 120, frameCount: 14, seed: 301 }),
  P('p-arcane-bolt', 'Arcane Bolt', 'magic-projectile', { colors: ['#ffffff', '#e08cff', '#9d4edd', '#5a189a'], particleCount: 18, frameCount: 16, seed: 401 }),
  P('p-holy-bolt', 'Holy Bolt', 'magic-projectile', { colors: ['#ffffff', '#fff3b0', '#ffd60a', '#ff9e00'], particleCount: 14, frameCount: 16, seed: 402 }),
  P('p-big-boom', 'Big Explosion', 'explosion', { particleCount: 40, power: 1.3, frameCount: 18, size: 64, seed: 501 }),
  P('p-ember-boom', 'Ember Burst', 'explosion', { colors: ['#fff6cc', '#ffb24d', '#ff5e1a', '#7a1e00', '#2e2e2e'], particleCount: 24, power: 0.8, frameCount: 14, seed: 502 }),
  P('p-inferno-ball', 'Inferno Fireball', 'fireball', { particleCount: 26, power: 1.2, frameCount: 16, seed: 601 }),
  P('p-crit-gold', 'Golden Crit', 'critical-hit', { particleCount: 16, power: 1.2, frameCount: 10, seed: 701 }),
  P('p-aegis', 'Aegis Block', 'shield-impact', { particleCount: 14, spread: 120, frameCount: 10, seed: 801 }),
  P('p-campfire', 'Campfire', 'fire', { particleCount: 30, power: 0.8, frameCount: 14, seed: 901 }),
  P('p-torch', 'Torch Flame', 'fire', { particleCount: 18, power: 0.6, size: 32, frameCount: 12, seed: 902 }),
  P('p-dark-smoke', 'Dark Smoke', 'smoke', { particleCount: 20, frameCount: 18, seed: 1001 }),
  P('p-geyser', 'Geyser Splash', 'water-splash', { particleCount: 30, power: 1.3, frameCount: 14, seed: 1101 }),
  P('p-storm-bolt', 'Storm Lightning', 'lightning', { particleCount: 12, frameCount: 10, seed: 1201 }),
  P('p-shatter', 'Ice Shatter', 'ice-shatter', { particleCount: 18, frameCount: 12, seed: 1301 }),
  P('p-acid-pool', 'Acid Pool', 'poison', { particleCount: 22, frameCount: 18, seed: 1401 }),
  P('p-nova', 'Arcane Nova', 'energy-burst', { particleCount: 26, power: 1.2, frameCount: 12, seed: 1501 }),
  P('p-wind-gust', 'Dust Gust', 'dust-cloud', { particleCount: 30, direction: 0, spread: 40, frameCount: 16, seed: 1601 }),
  P('p-welding', 'Spark Shower', 'sparks', { particleCount: 32, frameCount: 12, seed: 1701 }),
  P('p-rubble', 'Rubble Debris', 'debris', { particleCount: 22, power: 1.1, frameCount: 16, seed: 1801 }),
  P('p-autumn', 'Autumn Leaves', 'falling-leaves', { particleCount: 14, frameCount: 24, seed: 1901 }),
  P('p-downpour', 'Downpour', 'rain-splash', { particleCount: 26, frameCount: 12, seed: 2001 }),
  P('p-beam-up', 'Teleport Beam', 'teleport', { particleCount: 24, frameCount: 14, seed: 2101 }),
  P('p-heal', 'Healing Light', 'healing-aura', { particleCount: 16, frameCount: 18, seed: 2201 }),
  P('p-rune-circle', 'Rune Circle', 'magic-circle', { particleCount: 10, frameCount: 20, seed: 2301 }),
  P('p-void-portal', 'Void Portal', 'portal', { colors: ['#ffffff', '#8f7bbd', '#52427e', '#0d0a17'], particleCount: 30, frameCount: 20, seed: 2401 }),
  P('p-fire-portal', 'Fire Portal', 'portal', { colors: ['#fff6cc', '#ffd24d', '#ff7a1a', '#4a0a00'], particleCount: 30, frameCount: 20, seed: 2402 }),
];
