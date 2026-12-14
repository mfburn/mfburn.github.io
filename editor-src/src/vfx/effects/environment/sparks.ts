// Sparks — короткие яркие стрекочущие искры во все стороны с гравитацией
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'sparks',
  name: 'Sparks',
  category: 'environment',
  description: 'Россыпь ярких искр-стрижек с гравитацией',
  defaults: { colors: ['#ffffff', '#ffe08a', '#ff9f1c'], particleCount: 26, frameCount: 12 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const th = Math.max(1, params.particleSize * (s / 64) * 0.7);
    const g = s * 1.4;

    const sparks = Array.from({ length: params.particleCount }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      v: randRange(rng, 0.2, 0.7) * params.power,
      ph: randRange(rng, 0, 0.7),
      life: randRange(rng, 0.3, 0.7),
      blink: randRange(rng, 8, 16),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1) * params.speed;
      for (const sp of sparks) {
        const lt = t - sp.ph;
        if (lt <= 0 || lt >= sp.life) continue;
        const d = sp.v * s * lt;
        const x = cx + Math.cos(sp.ang) * d;
        const y = cy + Math.sin(sp.ang) * d + g * lt * lt * 0.5;
        const fade = 1 - lt / sp.life;
        // искра мерцает
        const blink = 0.5 + 0.5 * Math.sin(lt * sp.blink * Math.PI * 2);
        const col = paletteColor(params.colors, Math.min(1, (1 - fade) * 0.8));
        // стрижка: короткий отрезок по направлению движения
        const tx = Math.cos(sp.ang) * sp.v;
        const ty = Math.sin(sp.ang) * sp.v + g * lt;
        const tl = Math.hypot(tx, ty) || 1;
        const len = th * 2.2;
        for (let i = 0; i <= 2; i++) {
          const k = i / 2;
          setPx(frame, s, x - (tx / tl) * len * k, y - (ty / tl) * len * k,
            col[0], col[1], col[2], Math.round(255 * fade * blink * (1 - k * 0.6)));
        }
        drawDisc(frame, s, x, y, th * 0.5, paletteColor(params.colors, 0), Math.round(255 * fade * blink));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
