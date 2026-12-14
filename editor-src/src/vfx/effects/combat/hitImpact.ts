// Hit Impact — звездообразная вспышка удара с расходящимися лучами
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawLine, paletteColor } from '../../helpers';

const def: EffectDefinition = {
  id: 'hit-impact',
  name: 'Hit Impact',
  category: 'combat',
  description: 'Радиальная вспышка удара с лучами и осколками',
  defaults: { colors: ['#ffffff', '#ffe08a', '#ff9033'], particleCount: 10, frameCount: 8 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const rays = Math.max(4, Math.round(params.particleCount / 2));
    const rayData = Array.from({ length: rays }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      len: randRange(rng, 0.7, 1),
      w: randRange(rng, 0.6, 1.4),
    }));
    const shards = Array.from({ length: params.particleCount }, () => ({
      ang: randRange(rng, 0, Math.PI * 2),
      sp: randRange(rng, 0.3, 0.9),
      ph: randRange(rng, 0, 0.3),
    }));
    const th = Math.max(1, params.particleSize * (s / 64));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      const grow = t < 0.3 ? t / 0.3 : 1 - (t - 0.3) / 0.7; // быстрый рост, медленный спад
      const maxR = s * 0.45 * params.power;

      // ядро вспышки
      const coreR = maxR * 0.35 * (1 - t * 0.6) * (t < 0.25 ? t / 0.25 : 1);
      if (coreR > 0.4) drawDisc(frame, s, cx, cy, coreR, paletteColor(params.colors, 0), 255);

      // лучи
      for (const ray of rayData) {
        const L = maxR * ray.len * grow;
        if (L < 1) continue;
        const col = paletteColor(params.colors, Math.min(1, 0.3 + t * 0.7));
        drawLine(frame, s, cx, cy, cx + Math.cos(ray.ang) * L, cy + Math.sin(ray.ang) * L,
          col, th * ray.w * (1 - t * 0.5), Math.round(255 * (1 - t * 0.7)));
      }

      // осколки
      for (const sh of shards) {
        const lt = (t - sh.ph) / (1 - sh.ph);
        if (lt <= 0) continue;
        const d = sh.sp * s * 0.5 * lt * params.speed;
        const col = paletteColor(params.colors, 0.5 + 0.5 * (1 - lt));
        drawDisc(frame, s, cx + Math.cos(sh.ang) * d, cy + Math.sin(sh.ang) * d,
          th * 0.7 * (1 - lt * 0.5), col, Math.round(255 * (1 - lt)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
