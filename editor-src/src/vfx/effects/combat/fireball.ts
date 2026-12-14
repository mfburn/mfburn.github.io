// Fireball — летящий огненный шар с ревущим пламенным хвостом
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'fireball',
  name: 'Fireball',
  category: 'combat',
  description: 'Огненный шар с турбулентным пламенным хвостом',
  defaults: { colors: ['#fff6cc', '#ffd24d', '#ff7a1a', '#d41e00'], particleCount: 22, frameCount: 16, direction: 0 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const dirA = params.direction * DEG;
    const dx = Math.cos(dirA);
    const dy = Math.sin(dirA);
    const travel = s * 1.15;
    const sx = s / 2 - (dx * travel) / 2;
    const sy = s / 2 - (dy * travel) / 2;

    const flames = Array.from({ length: params.particleCount }, () => ({
      lag: randRange(rng, 0.01, 0.28),
      off: randRange(rng, -1, 1),
      wob: randRange(rng, 2, 6),
      ph: randRange(rng, 0, Math.PI * 2),
      size: randRange(rng, 0.5, 1.2),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      const prog = (t * params.speed) % 1.0001;
      const px = sx + dx * travel * prog;
      const py = sy + dy * travel * prog;
      const coreR = s * 0.1 * params.power;

      // пламенный хвост: частицы расширяются и светлеют->темнеют с возрастом
      for (const fl of flames) {
        const lt = prog - fl.lag;
        if (lt < 0) continue;
        const age = fl.lag / 0.28;
        const widen = 1 + age * 2.2;
        const sway = Math.sin(t * fl.wob * 8 + fl.ph) * s * 0.03 * age;
        const fx = sx + dx * travel * lt + -dy * (fl.off * coreR * 0.7 * widen + sway);
        const fy = sy + dy * travel * lt + dx * (fl.off * coreR * 0.7 * widen + sway);
        const col = paletteColor(params.colors, Math.min(1, 0.35 + age * 0.65));
        drawDisc(frame, s, fx, fy, coreR * fl.size * (1 - age * 0.55) * (1 + Math.sin(t * 20 + fl.ph) * 0.15),
          col, Math.round(230 * (1 - age * 0.8)));
      }

      // ядро: тёмная оболочка + жар
      drawDisc(frame, s, px, py, coreR * 1.15, paletteColor(params.colors, 0.75), 255);
      drawDisc(frame, s, px, py, coreR * 0.85, paletteColor(params.colors, 0.35), 255);
      drawDisc(frame, s, px - dx * coreR * 0.2, py - dy * coreR * 0.2, coreR * 0.45, paletteColor(params.colors, 0), 255);
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
