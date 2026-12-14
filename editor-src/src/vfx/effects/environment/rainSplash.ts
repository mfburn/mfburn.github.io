// Rain Splash — падающие косые струи дождя и короны брызг в точках падения
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawLine, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'rain-splash',
  name: 'Rain Splash',
  category: 'environment',
  description: 'Дождевые струи и короны брызг при падении',
  defaults: { colors: ['#eafcff', '#9be7ff', '#38b6e3'], particleCount: 20, frameCount: 12 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const ground = s * 0.88;
    const slant = 0.25; // наклон дождя
    const th = Math.max(1, params.particleSize * (s / 64) * 0.6);

    const drops = Array.from({ length: params.particleCount }, () => ({
      x0: randRange(rng, -s * 0.1, s * 1.1),
      ph: randRange(rng, 0, 1),
      v: randRange(rng, 0.8, 1.3),
      len: randRange(rng, 0.08, 0.16),
    }));
    const splashes = Array.from({ length: Math.max(4, Math.floor(params.particleCount / 3)) }, () => ({
      x: randRange(rng, s * 0.1, s * 0.9),
      ph: randRange(rng, 0, 1),
      r: randRange(rng, 0.5, 1),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount * params.speed;

      // падающие струи
      for (const d of drops) {
        const lt = (t * d.v + d.ph) % 1;
        const y = lt * (ground + s * 0.1);
        const x = d.x0 + y * slant;
        drawLine(frame, s, x - s * d.len * slant, y - s * d.len, x, y,
          paletteColor(params.colors, 0.6), th, 190);
      }

      // короны брызг
      for (const sp of splashes) {
        const lt = (t + sp.ph) % 1;
        if (lt > 0.5) continue;
        const k = lt / 0.5;
        const r = sp.r * s * 0.05 * (0.5 + k);
        const h = r * (1 - k) * 1.6;
        // арка короны: два крыла вверх
        for (let i = -3; i <= 3; i++) {
          const wing = 1 - Math.abs(i) / 4;
          setPx(frame, s, sp.x + (i * r) / 2, ground - wing * h,
            ...paletteColor(params.colors, 0.35), Math.round(220 * (1 - k)));
        }
        setPx(frame, s, sp.x, ground, ...paletteColor(params.colors, 0.6), Math.round(200 * (1 - k)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
