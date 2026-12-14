// Explosion — вспышка ядра, огненный шар, осколки и дымный шлейф
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawRing, paletteColor } from '../../helpers';

const def: EffectDefinition = {
  id: 'explosion',
  name: 'Explosion',
  category: 'combat',
  description: 'Взрыв с фазами: вспышка, огненный шар, осколки, дым',
  defaults: { colors: ['#fff6cc', '#ffd24d', '#ff7a1a', '#d41e00', '#3a3a3a'], particleCount: 30, frameCount: 16 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const maxR = s * 0.45 * params.power;

    const debris = Array.from({ length: params.particleCount }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      sp: randRange(rng, 0.35, 1),
      size: randRange(rng, 0.5, 1.3),
      ph: randRange(rng, 0, 0.25),
    }));
    const lumps = Array.from({ length: Math.max(6, params.particleCount / 3) }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      rad: randRange(rng, 0.2, 0.75),
      size: randRange(rng, 0.15, 0.3),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);

      // фаза 1: белая вспышка
      if (t < 0.15) {
        const k = 1 - t / 0.15;
        drawDisc(frame, s, cx, cy, maxR * 0.5 * k + 1, paletteColor(params.colors, 0), Math.round(255 * k));
      }

      // фаза 2: огненный шар из комков
      if (t >= 0.08 && t < 0.75) {
        const bt = (t - 0.08) / 0.67;
        const R = maxR * Math.min(1, bt * 2.2);
        for (const l of lumps) {
          const lr = R * l.rad;
          const grow = Math.min(1, bt * 3);
          const col = paletteColor(params.colors, Math.min(1, 0.2 + bt * 0.7 + l.rad * 0.2));
          drawDisc(frame, s, cx + Math.cos(l.ang) * lr, cy + Math.sin(l.ang) * lr,
            R * l.size * grow, col, Math.round(240 * (1 - bt * 0.3)));
        }
        drawDisc(frame, s, cx, cy, R * 0.5 * (1 - bt * 0.4), paletteColor(params.colors, 0.15), Math.round(255 * (1 - bt)));
      }

      // фаза 3: ударная волна-кольцо
      if (t >= 0.1 && t < 0.6) {
        const rt = (t - 0.1) / 0.5;
        drawRing(frame, s, cx, cy, maxR * 1.15 * rt, paletteColor(params.colors, 0.3),
          Math.max(1, params.particleSize * (s / 64) * (1 - rt)), Math.round(200 * (1 - rt)));
      }

      // фаза 4: осколки
      for (const d of debris) {
        const lt = (t - d.ph) / (1 - d.ph);
        if (lt <= 0) continue;
        const dist = d.sp * s * 0.55 * lt * params.speed;
        const col = paletteColor(params.colors, Math.min(1, 0.5 + lt));
        drawDisc(frame, s, cx + Math.cos(d.ang) * dist, cy + Math.sin(d.ang) * dist + s * 0.3 * lt * lt,
          Math.max(0.5, d.size * params.particleSize * (s / 64) * (1 - lt * 0.6)), col, Math.round(255 * (1 - lt)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
