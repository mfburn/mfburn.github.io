// Debris — куски обломков, разлетающиеся с гравитацией и отскоком от земли
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'debris',
  name: 'Debris',
  category: 'environment',
  description: 'Обломки с баллистикой, вращением и отскоком от земли',
  defaults: { colors: ['#c9a27a', '#8a6b4a', '#5c4630', '#33261a'], particleCount: 18, frameCount: 16 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s * 0.45;
    const ground = s * 0.92;
    const g = s * 2.4;

    const chunks = Array.from({ length: params.particleCount }, () => ({
      vx: randRange(rng, -0.45, 0.45) * params.power,
      vy: -randRange(rng, 0.2, 0.8) * params.power,
      size: randRange(rng, 0.5, 1.5),
      rot: randRange(rng, -6, 6),
      ph: randRange(rng, 0, 0.15),
      shape: Math.floor(rng() * 3),
      bounce: randRange(rng, 0.3, 0.55),
      shade: randRange(rng, 0.2, 0.9),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1) * params.speed;
      for (const c of chunks) {
        const lt = t - c.ph;
        if (lt <= 0) continue;
        // баллистика с одним отскоком
        let x = cx + c.vx * s * lt;
        let y = cy + c.vy * s * lt + g * lt * lt * 0.5;
        if (y > ground) {
          // время пересечения земли (приближённо) и отскок
          const disc = (c.vy * s) ** 2 + 2 * g * (ground - cy);
          const tg = (-(c.vy * s) + Math.sqrt(Math.max(0, disc))) / g;
          const dt = lt - tg;
          const vy2 = -(c.vy * s + g * tg) * c.bounce;
          x = cx + c.vx * s * lt;
          y = ground + vy2 * dt + g * dt * dt * 0.5;
          if (y > ground + 1) y = ground; // остановился
        }
        if (x < -4 || x > s + 4 || y > s + 4) continue;
        const px = Math.max(1, Math.round(c.size * params.particleSize * (s / 64)));
        const ra = c.rot * lt;
        const col = paletteColor(params.colors, c.shade);
        const cosr = Math.cos(ra);
        const sinr = Math.sin(ra);
        // вращающийся квадрат/ромб/палка
        for (let dy = -px; dy <= px; dy++) {
          for (let dx = -px; dx <= px; dx++) {
            let inside = false;
            if (c.shape === 0) inside = Math.abs(dx) + Math.abs(dy) <= px; // ромб
            else if (c.shape === 1) inside = Math.abs(dx) <= px && Math.abs(dy) <= px; // квадрат
            else inside = Math.abs(dx) <= px && Math.abs(dy) <= Math.max(0, px - 1); // плитка
            if (!inside) continue;
            setPx(frame, s, x + dx * cosr - dy * sinr, y + dx * sinr + dy * cosr, col[0], col[1], col[2], 255);
          }
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
