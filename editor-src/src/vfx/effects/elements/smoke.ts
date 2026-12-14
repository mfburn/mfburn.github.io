// Smoke — медленно поднимающиеся клубы, расширяющиеся и растворяющиеся
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor } from '../../helpers';

const def: EffectDefinition = {
  id: 'smoke',
  name: 'Smoke',
  category: 'elements',
  description: 'Медленные клубы дыма, растущие и растворяющиеся',
  defaults: { colors: ['#d7d7dd', '#9a9aa5', '#5c5c66', '#2e2e36'], particleCount: 16, frameCount: 16 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const baseY = s * 0.8;

    const puffs = Array.from({ length: params.particleCount }, () => ({
      x0: s / 2 + randRange(rng, -s * 0.15, s * 0.15),
      drift: randRange(rng, -0.12, 0.12),
      rise: randRange(rng, 0.4, 0.7),
      ph: randRange(rng, 0, 1),
      size: randRange(rng, 0.6, 1.4),
      wob: randRange(rng, 1, 3),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;
      for (const p of puffs) {
        const lt = (t * params.speed + p.ph) % 1;
        const y = baseY - lt * s * p.rise;
        const x = p.x0 + lt * s * p.drift + Math.sin(lt * p.wob * Math.PI * 2 + p.ph * 7) * s * 0.04;
        const r = Math.max(0.6, params.particleSize * (s / 64) * p.size * (0.6 + lt * 1.6) * params.power);
        const col = paletteColor(params.colors, Math.min(1, 0.2 + lt * 0.7));
        // дым полупрозрачный: альфа спадает к концу жизни
        drawDisc(frame, s, x, y, r, col, Math.round(150 * Math.sin(Math.min(1, lt * 1.4) * Math.PI)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
