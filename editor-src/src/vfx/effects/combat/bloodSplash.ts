// Blood Splash — веер капель с гравитацией и следами брызг
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'blood-splash',
  name: 'Blood Splash',
  category: 'combat',
  description: 'Веер капель с гравитацией и подтёками',
  defaults: { colors: ['#ff6b5e', '#d41e1e', '#8a0f0f', '#4d0505'], particleCount: 28, frameCount: 14, direction: -90, spread: 100 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const base = params.direction * DEG;
    const half = (params.spread * DEG) / 2;
    const grav = s * 1.6; // пикс/с^2 в условных единицах t

    const drops = Array.from({ length: params.particleCount }, () => ({
      ang: base + randRange(rng, -half, half),
      v: randRange(rng, 0.25, 0.75) * params.power,
      size: randRange(rng, 0.5, 1.4),
      drip: rng() < 0.25,
      shade: randRange(rng, 0.3, 1),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = (f / (params.frameCount - 1 || 1)) * params.speed;

      // центральный всплеск в первые кадры
      if (t < 0.25) {
        const r = s * 0.12 * (1 - t / 0.25);
        drawDisc(frame, s, cx, cy, r, paletteColor(params.colors, 0.2), 230);
      }

      for (const d of drops) {
        const dist = d.v * s * t;
        const x = cx + Math.cos(d.ang) * dist;
        const y = cy + Math.sin(d.ang) * dist + grav * t * t * 0.5;
        if (y > s + 4) continue;
        const fade = Math.max(0, 1 - t * (d.drip ? 0.4 : 0.9));
        const col = paletteColor(params.colors, d.shade * (0.4 + 0.6 * (1 - t)));
        const r = Math.max(0.5, d.size * params.particleSize * (s / 64) * (d.drip ? 0.8 : 1));
        drawDisc(frame, s, x, y, r, col, Math.round(255 * fade));
        // тянущийся след за крупными каплями
        if (d.size > 1 && t < 0.7) {
          const back = Math.min(dist, s * 0.06);
          drawDisc(frame, s, x - Math.cos(d.ang) * back, y - Math.sin(d.ang) * back, r * 0.6, col, Math.round(160 * fade));
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
