// Реестр всех эффектов
import type { EffectCategory, EffectDefinition, EffectParams } from './types';
import { DEFAULT_PARAMS } from './types';

import slash from './effects/combat/slash';
import hitImpact from './effects/combat/hitImpact';
import bloodSplash from './effects/combat/bloodSplash';
import magicProjectile from './effects/combat/magicProjectile';
import explosion from './effects/combat/explosion';
import fireball from './effects/combat/fireball';
import criticalHit from './effects/combat/criticalHit';
import shieldImpact from './effects/combat/shieldImpact';

import fire from './effects/elements/fire';
import smoke from './effects/elements/smoke';
import waterSplash from './effects/elements/waterSplash';
import lightning from './effects/elements/lightning';
import iceShatter from './effects/elements/iceShatter';
import poison from './effects/elements/poison';
import energyBurst from './effects/elements/energyBurst';
import dustCloud from './effects/elements/dustCloud';

import sparks from './effects/environment/sparks';
import debris from './effects/environment/debris';
import fallingLeaves from './effects/environment/fallingLeaves';
import rainSplash from './effects/environment/rainSplash';
import teleport from './effects/environment/teleport';
import healingAura from './effects/environment/healingAura';
import magicCircle from './effects/environment/magicCircle';
import portal from './effects/environment/portal';

export const EFFECTS: EffectDefinition[] = [
  slash, hitImpact, bloodSplash, magicProjectile, explosion, fireball, criticalHit, shieldImpact,
  fire, smoke, waterSplash, lightning, iceShatter, poison, energyBurst, dustCloud,
  sparks, debris, fallingLeaves, rainSplash, teleport, healingAura, magicCircle, portal,
];

export const EFFECT_MAP: Record<string, EffectDefinition> = Object.fromEntries(EFFECTS.map((e) => [e.id, e]));

export const CATEGORY_NAMES: Record<EffectCategory, string> = {
  combat: 'Combat',
  elements: 'Elements',
  environment: 'Environment',
};

export function makeParams(effectId: string, overrides: Partial<EffectParams> = {}): EffectParams {
  const def = EFFECT_MAP[effectId];
  return { ...DEFAULT_PARAMS, ...(def?.defaults ?? {}), ...overrides };
}

/** Генерация кадров эффекта (детерминированно) */
export function generateFrames(effectId: string, params: EffectParams) {
  const def = EFFECT_MAP[effectId];
  if (!def) return [];
  return def.generate(params);
}
