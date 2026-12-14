// Falling Leaves — листья, падающие с синусоидальным покачиванием и переворотом
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'falling-leaves',
  name: 'Falling Leaves',
  category: 'environment',
  description: 'Падающие листья с покачиванием и вращением',
  defaults: { colors: ['#e8f7a8', '#b8e356', '#d4883a', '#8a5a1e'], particleCount: 12, frameCount: 20 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const th = Math.max(1, params.particleSize * (s / 64));

    const leaves = Array.from({ length: params.particleCount }, () => ({
      x0: randRange(rng, 0, s),
      ph: randRange(rng, 0, 1),
      fall: randRange(rng, 0.5, 1),
      swayA: randRange(rng, 0.05, 0.18),
      swayF: randRange(rng, 2, 5),
      spin: randRange(rng, 2, 6),
      shade: randRange(rng, 0, 1),
    }));

    // форма листа 3x2 относительно угла наклона
    const leafShape: [number, number][] = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]];

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount * params.speed;
      for (const l of leaves) {
        const lt = (t * l.fall + l.ph) % 1;
        const y = lt * (s + 8) - 4;
        const x = l.x0 + Math.sin(lt * l.swayF * Math.PI * 2 + l.ph * 7) * s * l.swayA;
        // переворот: масштаб по X осциллирует — имитация вращения листа
        const flip = Math.sin(lt * l.spin * Math.PI * 2);
        const col = paletteColor(params.colors, l.shade);
        const colDark = paletteColor(params.colors, Math.min(1, l.shade + 0.3));
        for (const [dx, dy] of leafShape) {
          const sx = dx * th * flip;
          const shadeCol = flip < 0 ? colDark : col;
          setPx(frame, s, x + sx, y + dy * th * 0.7, shadeCol[0], shadeCol[1], shadeCol[2], 255);
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
