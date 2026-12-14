// Lightning — ломаная молния со среднесмещённым смещением, ветвями и мерцанием
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, drawLine, paletteColor } from '../../helpers';

function buildBolt(rng: () => number, x0: number, y0: number, x1: number, y1: number, rough: number): [number, number][] {
  const pts: [number, number][] = [[x0, y0]];
  const segs = 6;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const nx = -dy / (len || 1);
  const ny = dx / (len || 1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const off = randRange(rng, -rough, rough) * len * Math.sin(t * Math.PI);
    pts.push([x0 + dx * t + nx * off, y0 + dy * t + ny * off]);
  }
  pts.push([x1, y1]);
  return pts;
}

const def: EffectDefinition = {
  id: 'lightning',
  name: 'Lightning',
  category: 'elements',
  description: 'Разряд молнии с ветвями: каждые 2 кадра новая геометрия',
  defaults: { colors: ['#ffffff', '#fdfd96', '#5ee7ff', '#2b6bff'], particleCount: 8, frameCount: 10 },
  generate(params): Frame[] {
    const s = params.size;
    const frames: Frame[] = [];
    const th = Math.max(1, params.particleSize * (s / 64));
    const topX = s / 2;
    const branches = Math.max(1, Math.round(params.particleCount / 3));

    for (let f = 0; f < params.frameCount; f++) {
      // геометрия меняется каждые 2 кадра, но детерминированно от seed
      const geomIdx = Math.floor(f / 2);
      const rng = mulberry32(params.seed + geomIdx * 7919);
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      const flicker = 0.6 + 0.4 * Math.abs(Math.sin(f * 2.7));
      const appear = Math.min(1, f / 2); // молния "проходит" вниз за 2 кадра
      const fade = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;

      const endX = topX + randRange(rng, -s * 0.15, s * 0.15);
      const endY = s * 0.95;
      const bolt = buildBolt(rng, topX, -1, endX, endY * appear, 0.16);

      // основной канал: широкое свечение + жгут
      for (let i = 0; i < bolt.length - 1; i++) {
        const [ax, ay] = bolt[i];
        const [bx, by] = bolt[i + 1];
        drawLine(frame, s, ax, ay, bx, by, paletteColor(params.colors, 0.55), th * 2.2, Math.round(120 * flicker * fade));
        drawLine(frame, s, ax, ay, bx, by, paletteColor(params.colors, 0), th, Math.round(255 * fade));
      }

      // ветви
      for (let b = 0; b < branches; b++) {
        const src = bolt[2 + Math.floor(rng() * (bolt.length - 4))];
        const ang = randRange(rng, 0, Math.PI * 2);
        const bl = randRange(rng, s * 0.12, s * 0.3);
        const bpts = buildBolt(rng, src[0], src[1], src[0] + Math.cos(ang) * bl, src[1] + Math.abs(Math.sin(ang)) * bl, 0.25);
        for (let i = 0; i < bpts.length - 1; i++) {
          drawLine(frame, s, bpts[i][0], bpts[i][1], bpts[i + 1][0], bpts[i + 1][1],
            paletteColor(params.colors, 0.35), Math.max(1, th * 0.7), Math.round(200 * flicker * fade));
        }
      }

      // вспышка в точке удара
      if (appear >= 1) {
        const k = fade * flicker;
        drawDisc(frame, s, endX, endY, s * 0.08 * params.power, paletteColor(params.colors, 0.1), Math.round(255 * k));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
