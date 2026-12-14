// Teleport — сходящийся столб света и поднимающиеся частицы
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'teleport',
  name: 'Teleport',
  category: 'environment',
  description: 'Луч телепортации: столб света и взлетающие частицы',
  defaults: { colors: ['#ffffff', '#8affff', '#2bc8ff', '#7b2bff'], particleCount: 20, frameCount: 14 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const th = Math.max(1, params.particleSize * (s / 64));

    const motes = Array.from({ length: params.particleCount }, () => ({
      x0: randRange(rng, 0.1, 0.9),
      ph: randRange(rng, 0, 1),
      sp: randRange(rng, 0.5, 1.2),
      size: randRange(rng, 0.5, 1.2),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      // луч сужается к концу (исчезновение)
      const beamW = s * 0.22 * params.power * (t < 0.5 ? t * 2 : 1 - (t - 0.5) * 1.6);
      const beamA = Math.round(160 * (t < 0.5 ? 0.5 + t : 1 - (t - 0.5) * 1.6));

      // вертикальный столб с мерцающими краями
      for (let x = Math.floor(cx - beamW); x <= Math.ceil(cx + beamW); x++) {
        const edge = 1 - Math.abs(x - cx) / (beamW || 1);
        for (let y = 0; y < s; y++) {
          const flick = 0.75 + 0.25 * Math.sin(y * 0.5 + f * 1.7);
          setPx(frame, s, x, y, ...paletteColor(params.colors, 0.45 + (1 - edge) * 0.4), Math.round(beamA * edge * flick));
        }
      }
      // яркая сердцевина
      for (let y = 0; y < s; y++) {
        const flick = 0.7 + 0.3 * Math.sin(y * 0.8 - f * 2.3);
        drawDisc(frame, s, cx, y, Math.max(0.5, beamW * 0.25), paletteColor(params.colors, 0.05), Math.round(beamA * flick));
      }

      // взлетающие частицы внутри луча
      for (const m of motes) {
        const lt = (t * params.speed * m.sp + m.ph) % 1;
        const x = s * m.x0 * 0.5 + cx * 0.5 + Math.sin(lt * 8 + m.ph * 9) * beamW * 0.3;
        const y = s - lt * s;
        const vis = Math.min(1, beamW / (s * 0.05) || 0);
        if (vis <= 0.05) continue;
        drawDisc(frame, s, x, y, th * m.size, paletteColor(params.colors, 0.2), Math.round(230 * Math.sin(lt * Math.PI) * vis));
      }

      // кольцо у основания
      if (beamW > 1) {
        const ry = beamW * 0.35;
        const n = 24;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          setPx(frame, s, cx + Math.cos(a) * beamW * 1.2, s * 0.92 + Math.sin(a) * ry, ...paletteColor(params.colors, 0.3), beamA);
        }
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
