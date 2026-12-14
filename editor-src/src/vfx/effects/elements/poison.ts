// Poison — ядовитая лужа с поднимающимися лопающимися пузырями
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawRing, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'poison',
  name: 'Poison',
  category: 'elements',
  description: 'Бурлящая ядовитая лужа с пузырями и испарениями',
  defaults: { colors: ['#efff9e', '#a4e635', '#4d9a00', '#1f5c00'], particleCount: 18, frameCount: 16 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const baseY = s * 0.7;
    const th = Math.max(1, params.particleSize * (s / 64));

    const bubbles = Array.from({ length: params.particleCount }, () => ({
      x0: cx + randRange(rng, -s * 0.28, s * 0.28),
      ph: randRange(rng, 0, 1),
      rise: randRange(rng, 0.15, 0.4),
      size: randRange(rng, 0.5, 1.5),
      wob: randRange(rng, 2, 5),
    }));
    const lumps = Array.from({ length: Math.max(4, Math.floor(params.particleCount / 4)) }, () => ({
      x: cx + randRange(rng, -s * 0.3, s * 0.3),
      ph: randRange(rng, 0, Math.PI * 2),
      r: randRange(rng, 0.04, 0.1),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;

      // лужа: кипящие бугорки
      for (const l of lumps) {
        const r = s * l.r * params.power * (1 + Math.sin(t * 12 + l.ph) * 0.35);
        drawDisc(frame, s, l.x, baseY, r, paletteColor(params.colors, 0.55), 235);
      }
      // поверхность лужи
      for (let x = Math.floor(cx - s * 0.34); x < cx + s * 0.34; x++) {
        const edge = Math.cos(((x - cx) / (s * 0.34)) * Math.PI * 0.5);
        drawDisc(frame, s, x, baseY, edge * s * 0.04 + 0.5, paletteColor(params.colors, 0.4), 200);
      }

      // пузыри: поднимаются, растут и лопаются (расходящееся кольцо)
      for (const b of bubbles) {
        const lt = (t * params.speed + b.ph) % 1;
        const y = baseY - lt * s * b.rise - s * 0.03;
        const x = b.x0 + Math.sin(lt * b.wob * 3 + b.ph * 8) * s * 0.02;
        const r = th * b.size * (0.5 + lt * 1.3);
        if (lt < 0.8) {
          drawRing(frame, s, x, y, r, paletteColor(params.colors, 0.25), 1, Math.round(220 * (1 - lt * 0.4)));
          setPx(frame, s, x, y - r, ...paletteColor(params.colors, 0), 255);
        } else {
          const pt = (lt - 0.8) / 0.2;
          drawRing(frame, s, x, y, r * (1 + pt * 1.5), paletteColor(params.colors, 0.5), 1, Math.round(200 * (1 - pt)), 0.7);
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
