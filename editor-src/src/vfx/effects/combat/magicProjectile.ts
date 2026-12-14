// Magic Projectile — пульсирующая сфера с магическим следом, летящая через кадр
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'magic-projectile',
  name: 'Magic Projectile',
  category: 'combat',
  description: 'Летящий магический снаряд с пульсацией и шлейфом',
  defaults: { colors: ['#ffffff', '#e08cff', '#9d4edd', '#5a189a'], particleCount: 16, frameCount: 16 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const dirA = params.direction * DEG;
    const dx = Math.cos(dirA);
    const dy = Math.sin(dirA);
    const travel = s * 1.2;
    const startX = s / 2 - (dx * travel) / 2;
    const startY = s / 2 - (dy * travel) / 2;

    const motes = Array.from({ length: params.particleCount }, () => ({
      lag: randRange(rng, 0.02, 0.3),
      off: randRange(rng, -s * 0.08, s * 0.08),
      wob: randRange(rng, 1, 4),
      size: randRange(rng, 0.4, 1),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      const prog = t * params.speed % 1.0001;
      const px = startX + dx * travel * prog;
      const py = startY + dy * travel * prog;
      const pulse = 1 + Math.sin(t * Math.PI * 4) * 0.18;
      const coreR = s * 0.09 * params.power * pulse;

      // шлейф из частиц позади снаряда
      for (const m of motes) {
        const lt = prog - m.lag;
        if (lt < 0 || lt > 1) continue;
        const mx = startX + dx * travel * lt + -dy * m.off * Math.sin(lt * m.wob * 6);
        const my = startY + dy * travel * lt + dx * m.off * Math.sin(lt * m.wob * 6);
        const age = (prog - lt) / m.lag;
        const col = paletteColor(params.colors, Math.min(1, 0.4 + age));
        drawDisc(frame, s, mx, my, coreR * 0.5 * m.size * (1 - age * 0.6), col, Math.round(200 * (1 - age)));
      }

      // свечение и ядро
      drawDisc(frame, s, px, py, coreR * 1.8, paletteColor(params.colors, 0.6), 90);
      drawDisc(frame, s, px, py, coreR, paletteColor(params.colors, 0.25), 230);
      drawDisc(frame, s, px, py, coreR * 0.5, paletteColor(params.colors, 0), 255);
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
