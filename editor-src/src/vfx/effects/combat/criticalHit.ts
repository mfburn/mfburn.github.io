// Critical Hit — крупная четырёхлучевая звезда, расширяющийся крест и вылет частиц
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawLine, drawRing, paletteColor, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'critical-hit',
  name: 'Critical Hit',
  category: 'combat',
  description: 'Критический удар: звезда-вспышка и двойная ударная волна',
  defaults: { colors: ['#ffffff', '#ffe45e', '#ff9f1c', '#e71d36'], particleCount: 14, frameCount: 10 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const maxR = s * 0.48 * params.power;
    const rot = params.direction * DEG;
    const th = Math.max(1, params.particleSize * (s / 64));

    const pops = Array.from({ length: params.particleCount }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      sp: randRange(rng, 0.3, 1),
      ph: randRange(rng, 0.05, 0.35),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      const grow = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;

      // четыре главных луча + четыре коротких диагональных
      for (let k = 0; k < 4; k++) {
        const a = rot + (k * Math.PI) / 2;
        const L = maxR * grow;
        if (L > 1) drawLine(frame, s, cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L,
          paletteColor(params.colors, 0.15), th * 1.4 * (1 - t * 0.4), Math.round(255 * (1 - t * 0.5)));
        const a2 = a + Math.PI / 4;
        const L2 = maxR * 0.55 * grow;
        if (L2 > 1) drawLine(frame, s, cx, cy, cx + Math.cos(a2) * L2, cy + Math.sin(a2) * L2,
          paletteColor(params.colors, 0.4), th * (1 - t * 0.4), Math.round(230 * (1 - t * 0.6)));
      }

      // ядро
      const coreR = maxR * 0.28 * (t < 0.25 ? t / 0.25 : 1 - (t - 0.25) * 0.8);
      if (coreR > 0.4) drawDisc(frame, s, cx, cy, coreR, paletteColor(params.colors, 0), 255);

      // двойная ударная волна
      if (t > 0.15 && t < 0.8) {
        const rt = (t - 0.15) / 0.65;
        drawRing(frame, s, cx, cy, maxR * 1.05 * rt, paletteColor(params.colors, 0.5), th, Math.round(180 * (1 - rt)));
        if (rt > 0.2) drawRing(frame, s, cx, cy, maxR * 1.05 * (rt - 0.2), paletteColor(params.colors, 0.7), th, Math.round(140 * (1 - rt)));
      }

      // вылетающие частицы
      for (const p of pops) {
        const lt = (t - p.ph) / (1 - p.ph);
        if (lt <= 0) continue;
        const d = p.sp * s * 0.5 * lt;
        drawDisc(frame, s, cx + Math.cos(p.ang) * d, cy + Math.sin(p.ang) * d,
          th * 0.8 * (1 - lt * 0.5), paletteColor(params.colors, 0.3 + lt * 0.6), Math.round(255 * (1 - lt)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
