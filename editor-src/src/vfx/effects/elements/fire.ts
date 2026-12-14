// Fire — поднимающееся пламя от линии основания с мерцанием
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor } from '../../helpers';

const def: EffectDefinition = {
  id: 'fire',
  name: 'Fire',
  category: 'elements',
  description: 'Живое пламя: поднимающиеся языки с мерцанием',
  defaults: { colors: ['#fff6cc', '#ffd24d', '#ff7a1a', '#d41e00', '#4a0a00'], particleCount: 26, frameCount: 14 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const baseY = s * 0.85;
    const th = Math.max(1, params.particleSize * (s / 64));

    // языки пламени: рождаются у основания, поднимаются и угасают
    const tongues = Array.from({ length: params.particleCount }, () => ({
      x0: randRange(rng, s * 0.2, s * 0.8),
      h: randRange(rng, 0.35, 0.75) * params.power,
      sway: randRange(rng, 1.5, 4),
      ph: randRange(rng, 0, 1),
      w: randRange(rng, 0.7, 1.6),
      life: randRange(rng, 0.5, 1),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;

      // жар у основания
      drawDisc(frame, s, s / 2, baseY, s * 0.22, paletteColor(params.colors, 0.25), 110);

      for (const g of tongues) {
        const lt = ((t * params.speed + g.ph) % g.life) / g.life;
        const h = g.h * s * Math.sin(Math.min(1, lt * 2.5) * Math.PI * 0.5);
        const x = g.x0 + Math.sin(lt * g.sway * Math.PI * 2 + g.ph * 9) * s * 0.05 * lt;
        const y = baseY - h;
        const flick = 1 + Math.sin(t * 30 + g.ph * 20) * 0.15;
        const col = paletteColor(params.colors, Math.min(1, 0.15 + lt * 0.85));
        const r = th * g.w * (1 - lt * 0.65) * flick;
        if (r > 0.3) drawDisc(frame, s, x, y, r, col, Math.round(240 * (1 - lt * 0.75)));
        // светлое ядро языка
        if (lt < 0.5) drawDisc(frame, s, x, y + r * 0.4, r * 0.5, paletteColor(params.colors, 0.05), 200);
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
