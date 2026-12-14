// Energy Burst — концентрические кольца энергии и радиальные искры
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawRing, paletteColor } from '../../helpers';

const def: EffectDefinition = {
  id: 'energy-burst',
  name: 'Energy Burst',
  category: 'elements',
  description: 'Импульс энергии: кольца-волны и радиальные искры',
  defaults: { colors: ['#ffffff', '#8affff', '#2bc8ff', '#7b2bff'], particleCount: 20, frameCount: 12 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const maxR = s * 0.46 * params.power;
    const th = Math.max(1, params.particleSize * (s / 64));

    const sparks = Array.from({ length: params.particleCount }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      sp: randRange(rng, 0.4, 1),
      ph: randRange(rng, 0, 0.2),
      len: randRange(rng, 0.5, 1.2),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1) * params.speed;

      // ядро-заряд
      drawDisc(frame, s, cx, cy, s * 0.06 * (1 + Math.sin(t * 25) * 0.2), paletteColor(params.colors, 0), Math.round(255 * (1 - t * 0.7)));

      // три волны колец
      for (let w = 0; w < 3; w++) {
        const wt = (t - w * 0.15) / (1 - w * 0.15);
        if (wt <= 0 || wt >= 1) continue;
        drawRing(frame, s, cx, cy, maxR * wt, paletteColor(params.colors, 0.3 + w * 0.2),
          th * (1.4 - w * 0.3) * (1 - wt * 0.5), Math.round(230 * (1 - wt)), w === 2 ? 0.75 : 1, wt * 2);
      }

      // радиальные искры
      for (const sp of sparks) {
        const lt = (t - sp.ph) / (1 - sp.ph);
        if (lt <= 0 || lt >= 1) continue;
        const d0 = sp.sp * maxR * lt;
        const d1 = d0 + s * 0.06 * sp.len;
        const x0 = cx + Math.cos(sp.ang) * d0;
        const y0 = cy + Math.sin(sp.ang) * d0;
        const x1 = cx + Math.cos(sp.ang) * d1;
        const y1 = cy + Math.sin(sp.ang) * d1;
        const col = paletteColor(params.colors, 0.2 + lt * 0.6);
        const dx = x1 - x0;
        const dy = y1 - y0;
        const steps = Math.max(2, Math.ceil(Math.hypot(dx, dy)));
        for (let i = 0; i <= steps; i++) {
          drawDisc(frame, s, x0 + (dx * i) / steps, y0 + (dy * i) / steps, th * 0.6 * (1 - lt * 0.5), col, Math.round(255 * (1 - lt)));
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
