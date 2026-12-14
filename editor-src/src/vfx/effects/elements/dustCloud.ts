// Dust Cloud — облако пыли, дрейфующее по ветру с мягкими клубами
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'dust-cloud',
  name: 'Dust Cloud',
  category: 'elements',
  description: 'Дрейфующее облако пыли и песка по направлению ветра',
  defaults: { colors: ['#efe6d0', '#d6c8a8', '#a89578', '#6b5d49'], particleCount: 24, frameCount: 16, direction: 0, spread: 50 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const dirA = params.direction * DEG;
    const half = (params.spread * DEG) / 2;
    const cx = s / 2;
    const cy = s * 0.65;

    const motes = Array.from({ length: params.particleCount }, () => ({
      ang: dirA + randRange(rng, -half, half),
      sp: randRange(rng, 0.2, 0.6),
      ph: randRange(rng, 0, 1),
      size: randRange(rng, 0.5, 1.6),
      wob: randRange(rng, 1, 4),
      lift: randRange(rng, -0.15, 0.05),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;
      for (const m of motes) {
        const lt = (t * params.speed + m.ph) % 1;
        const d = m.sp * s * lt;
        const x = cx + Math.cos(m.ang) * d + Math.sin(lt * m.wob * 5 + m.ph * 9) * s * 0.03;
        const y = cy + Math.sin(m.ang) * d * 0.4 + m.lift * s * lt;
        const r = Math.max(0.6, params.particleSize * (s / 64) * m.size * (0.5 + lt * 1.4) * params.power);
        // пыль очень мягкая: низкая альфа, синусная жизнь
        const alpha = Math.round(120 * Math.sin(Math.min(1, lt * 1.3) * Math.PI));
        drawDisc(frame, s, x, y, r, paletteColor(params.colors, Math.min(1, 0.2 + lt * 0.6)), alpha);
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
