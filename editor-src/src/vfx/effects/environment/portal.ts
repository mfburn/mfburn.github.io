// Portal — воронка портала: частицы по спирали закручиваются к центру
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawRing, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'portal',
  name: 'Portal',
  category: 'environment',
  description: 'Воронка портала: спиральные рукава и тёмное ядро',
  defaults: { colors: ['#ffffff', '#e08cff', '#7b2bff', '#240046'], particleCount: 28, frameCount: 20 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const R = s * 0.4 * params.power;
    const th = Math.max(1, params.particleSize * (s / 64));

    const arms = Array.from({ length: params.particleCount }, (_, i) => ({
      arm: i % 3,
      ph: randRange(rng, 0, 1),
      sp: randRange(rng, 0.7, 1.3),
      size: randRange(rng, 0.5, 1.2),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;
      const rot = t * Math.PI * 2 * params.speed;

      // диск портала: вихревые полосы
      const nR = Math.ceil(R);
      for (let rr = nR; rr > 0; rr--) {
        const n = Math.max(8, rr * 4);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          // спиральный узор: яркость зависит от угла + радиуса + времени
          const swirl = Math.sin(a * 3 + rr * 0.45 - rot * 3);
          if (swirl < 0.1) continue;
          const k = rr / R;
          const alpha = Math.round(200 * swirl * (1 - k * 0.5) * (k > 0.9 ? (1 - k) * 10 : 1));
          if (alpha <= 8) continue;
          setPx(frame, s, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85,
            ...paletteColor(params.colors, Math.min(1, 0.25 + (1 - k) * 0.6)), alpha);
        }
      }

      // тёмное ядро со светящимся ободком
      const coreR = R * 0.28;
      drawDisc(frame, s, cx, cy, coreR, paletteColor(params.colors, params.colors.length - 1 >= 0 ? 1 : 0), 255);
      drawRing(frame, s, cx, cy, coreR, paletteColor(params.colors, 0.1), th, 255);

      // частицы, закручивающиеся внутрь по спирали
      for (const p of arms) {
        const lt = (t * params.speed * p.sp + p.ph) % 1;
        const rr = R * (1 - lt * 0.9);
        const a = (p.arm / 3) * Math.PI * 2 + lt * Math.PI * 4 + rot;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * 0.85;
        drawDisc(frame, s, x, y, th * p.size * (0.5 + lt), paletteColor(params.colors, 0.15 + lt * 0.4),
          Math.round(230 * Math.sin(lt * Math.PI) + 60));
      }

      // внешнее мерцающее кольцо
      const nRing = Math.max(20, Math.floor(R * 3.2));
      for (let i = 0; i < nRing; i++) {
        const a = (i / nRing) * Math.PI * 2 + rot * 0.5;
        if (i % 4 === 3) continue;
        setPx(frame, s, cx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05 * 0.85,
          ...paletteColor(params.colors, 0.35), 150);
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
