// Healing Aura — мягкая пульсирующая аура с восходящими крестиками-искрами
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawRing, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'healing-aura',
  name: 'Healing Aura',
  category: 'environment',
  description: 'Исцеляющая аура: пульс и восходящие светящиеся крестики',
  defaults: { colors: ['#ffffff', '#fff3b0', '#a4e635', '#38b000'], particleCount: 14, frameCount: 16 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const baseY = s * 0.8;
    const th = Math.max(1, params.particleSize * (s / 64));

    const sparkles = Array.from({ length: params.particleCount }, () => ({
      x0: randRange(rng, 0.2, 0.8),
      ph: randRange(rng, 0, 1),
      sp: randRange(rng, 0.5, 1),
      size: randRange(rng, 0.6, 1.3),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;

      // пульсирующие кольца ауры у основания
      for (let w = 0; w < 2; w++) {
        const wt = (t * params.speed + w * 0.5) % 1;
        const rx = s * 0.3 * params.power * (0.4 + wt * 0.6);
        const n = Math.max(18, Math.floor(rx * 3));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          setPx(frame, s, cx + Math.cos(a) * rx, baseY + Math.sin(a) * rx * 0.3,
            ...paletteColor(params.colors, 0.4 + w * 0.2), Math.round(170 * (1 - wt)));
        }
      }

      // восходящие крестики-искры (мерцают, разворачиваясь)
      for (const sp of sparkles) {
        const lt = (t * params.speed * sp.sp + sp.ph) % 1;
        const x = s * sp.x0 + Math.sin(lt * 6 + sp.ph * 8) * s * 0.03;
        const y = baseY - lt * s * 0.65;
        const r = th * sp.size * (0.6 + Math.sin(lt * Math.PI) * 0.8);
        const alpha = Math.round(230 * Math.sin(lt * Math.PI));
        const col = paletteColor(params.colors, 0.15 + lt * 0.4);
        // крестик
        for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) {
          setPx(frame, s, x + i, y, col[0], col[1], col[2], Math.round(alpha * (1 - Math.abs(i) / (r + 1))));
          setPx(frame, s, x, y + i, col[0], col[1], col[2], Math.round(alpha * (1 - Math.abs(i) / (r + 1))));
        }
      }

      // мягкое свечение столбиком по центру
      for (let y = Math.floor(s * 0.3); y < baseY; y++) {
        const k = (y - s * 0.3) / (baseY - s * 0.3);
        const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4 + k * 3);
        drawRing(frame, s, cx, y, th * 0.5, paletteColor(params.colors, 0.25), 1, Math.round(60 * (1 - k) * pulse));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
