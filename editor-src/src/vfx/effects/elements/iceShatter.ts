// Ice Shatter — кристалл раскалывается на летящие вращающиеся осколки
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawLine, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'ice-shatter',
  name: 'Ice Shatter',
  category: 'elements',
  description: 'Ледяной кристалл разлетается на острые осколки',
  defaults: { colors: ['#ffffff', '#c8f4ff', '#6fd2ff', '#2b7fff'], particleCount: 14, frameCount: 12 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const th = Math.max(1, params.particleSize * (s / 64));

    // осколок = треугольник из 3 точек, летит наружу и вращается
    const shards = Array.from({ length: params.particleCount }, (_, i) => {
      const ang = (i / params.particleCount) * Math.PI * 2 + randRange(rng, -0.2, 0.2);
      return {
        ang,
        v: randRange(rng, 0.25, 0.7) * params.power,
        rot: randRange(rng, -4, 4),
        len: randRange(rng, 0.08, 0.2),
        w: randRange(rng, 0.4, 0.9),
        ph: randRange(rng, 0, 0.1),
      };
    });

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1) * params.speed;

      // фаза 1: кристалл стоит и трескается
      if (t < 0.2) {
        const k = t / 0.2;
        const cr = s * 0.16 * params.power;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          drawLine(frame, s, cx, cy, cx + Math.cos(a) * cr, cy + Math.sin(a) * cr, paletteColor(params.colors, 0.3), th, 255);
        }
        drawLine(frame, s, cx, cy - cr, cx, cy + cr, paletteColor(params.colors, 0.1), th, 255);
        drawLine(frame, s, cx - cr * 0.8, cy, cx + cr * 0.8, cy, paletteColor(params.colors, 0.1), th, 255);
        // трещины
        if (k > 0.4) {
          drawLine(frame, s, cx - cr * 0.5, cy - cr * 0.3, cx + cr * 0.3, cy + cr * 0.4, paletteColor(params.colors, 0), 1, 255);
          drawLine(frame, s, cx + cr * 0.4, cy - cr * 0.5, cx - cr * 0.2, cy + cr * 0.2, paletteColor(params.colors, 0), 1, 255);
        }
      }

      // фаза 2: осколки разлетаются
      for (const sh of shards) {
        const lt = t - sh.ph - 0.15;
        if (lt <= 0) continue;
        const d = sh.v * s * lt;
        const x = cx + Math.cos(sh.ang) * d;
        const y = cy + Math.sin(sh.ang) * d + s * 0.25 * lt * lt;
        if (x < -4 || x > s + 4 || y > s + 4) continue;
        const L = sh.len * s * (1 - lt * 0.3);
        const ra = sh.ang + sh.rot * lt;
        const fade = Math.max(0, 1 - lt * 1.1);
        // осколок как два отрезка под углом (треугольный)
        drawLine(frame, s, x - Math.cos(ra) * L, y - Math.sin(ra) * L, x + Math.cos(ra) * L, y + Math.sin(ra) * L,
          paletteColor(params.colors, 0.25 + sh.w * 0.3), th * sh.w, Math.round(255 * fade));
        drawLine(frame, s, x, y, x + Math.cos(ra + 1.9) * L * 0.7, y + Math.sin(ra + 1.9) * L * 0.7,
          paletteColor(params.colors, 0.5), th * 0.7, Math.round(200 * fade));
        if (L > 2) setPx(frame, s, x, y, ...paletteColor(params.colors, 0), Math.round(255 * fade));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
