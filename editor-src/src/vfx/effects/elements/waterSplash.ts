// Water Splash — всплеск воды: корона капель вверх с гравитацией и рябь
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'water-splash',
  name: 'Water Splash',
  category: 'elements',
  description: 'Водяной всплеск: корона капель и расходящаяся рябь',
  defaults: { colors: ['#eafcff', '#9be7ff', '#38b6e3', '#1269a8'], particleCount: 22, frameCount: 14 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const baseY = s * 0.75;
    const g = s * 2.2;

    const drops = Array.from({ length: params.particleCount }, () => ({
      vx: randRange(rng, -0.3, 0.3) * params.power,
      vy: -randRange(rng, 0.35, 0.85) * params.power,
      size: randRange(rng, 0.5, 1.3),
      ph: randRange(rng, 0, 0.15),
      shade: randRange(rng, 0.1, 0.8),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = (f / (params.frameCount - 1 || 1)) * params.speed;

      // центральная струя в начале
      if (t < 0.35) {
        const h = s * 0.3 * Math.sin((t / 0.35) * Math.PI * 0.5);
        for (let y = 0; y < h; y += 1) {
          const w = (1 - y / (h || 1)) * s * 0.05;
          setPx(frame, s, cx - w, baseY - y, ...paletteColor(params.colors, 0.3), 220);
          setPx(frame, s, cx + w, baseY - y, ...paletteColor(params.colors, 0.3), 220);
          if (w > 1) setPx(frame, s, cx, baseY - y, ...paletteColor(params.colors, 0.1), 240);
        }
      }

      // капли по баллистике
      for (const d of drops) {
        const lt = t - d.ph;
        if (lt <= 0) continue;
        const x = cx + d.vx * s * lt;
        const y = baseY + d.vy * s * lt + g * lt * lt * 0.5;
        if (y > s + 2) continue;
        const r = Math.max(0.5, d.size * params.particleSize * (s / 64));
        drawDisc(frame, s, x, y, r, paletteColor(params.colors, d.shade), 235);
      }

      // эллиптическая рябь на поверхности
      if (t > 0.1 && t < 0.9) {
        const rt = (t - 0.1) / 0.8;
        const rx = s * 0.35 * rt * params.power;
        const ry = rx * 0.3;
        const n = Math.max(16, Math.floor(rx * 3));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          setPx(frame, s, cx + Math.cos(a) * rx, baseY + Math.sin(a) * ry,
            ...paletteColor(params.colors, 0.4), Math.round(180 * (1 - rt)));
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
