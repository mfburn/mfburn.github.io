// Magic Circle — вращающийся рунический круг с двойным кольцом и пульсацией
import type { EffectDefinition, Frame } from '../../types';

import { createFrame, paletteColor, setPx } from '../../helpers';

const def: EffectDefinition = {
  id: 'magic-circle',
  name: 'Magic Circle',
  category: 'environment',
  description: 'Рунический круг: вращающиеся кольца, руны и пульс',
  defaults: { colors: ['#ffe9ff', '#e08cff', '#9d4edd', '#5a189a'], particleCount: 8, frameCount: 20 },
  generate(params): Frame[] {
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const R = s * 0.42 * params.power;
    const runes = Math.max(4, params.particleCount);

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / params.frameCount;
      const rot1 = t * Math.PI * 2 * params.speed;
      const rot2 = -t * Math.PI * 2 * params.speed * 0.7;
      const pulse = 0.75 + 0.25 * Math.sin(t * Math.PI * 4);

      // внешнее кольцо (пунктир, вращение)
      const n1 = Math.max(24, Math.floor(R * 3));
      for (let i = 0; i < n1; i++) {
        const a = (i / n1) * Math.PI * 2 + rot1;
        if (i % 3 === 2) continue;
        setPx(frame, s, cx + Math.cos(a) * R, cy + Math.sin(a) * R,
          ...paletteColor(params.colors, 0.45), Math.round(230 * pulse));
      }
      // внутреннее кольцо (сплошное, обратное вращение)
      const R2 = R * 0.72;
      const n2 = Math.max(18, Math.floor(R2 * 3));
      for (let i = 0; i < n2; i++) {
        const a = (i / n2) * Math.PI * 2 + rot2;
        setPx(frame, s, cx + Math.cos(a) * R2, cy + Math.sin(a) * R2,
          ...paletteColor(params.colors, 0.25), Math.round(200 * pulse));
      }

      // руны: короткие штрихи между кольцами
      for (let i = 0; i < runes; i++) {
        const a = (i / runes) * Math.PI * 2 + rot1;
        const rr = (R + R2) / 2;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        const tangent = a + Math.PI / 2;
        const l = s * 0.05;
        for (let k = -1; k <= 1; k++) {
          setPx(frame, s, x + Math.cos(tangent) * l * k, y + Math.sin(tangent) * l * k,
            ...paletteColor(params.colors, 0.05), 255);
        }
        if (i % 2 === 0) {
          setPx(frame, s, x + Math.cos(a) * l, y + Math.sin(a) * l, ...paletteColor(params.colors, 0.05), 255);
        }
      }

      // центральная пентаграмма-связка (упрощённая звезда из линий)
      const star = Math.min(5, Math.max(3, Math.floor(runes / 2)));
      const starPts: [number, number][] = [];
      for (let i = 0; i < star; i++) {
        const a = (i / star) * Math.PI * 2 - Math.PI / 2 + rot2 * 0.5;
        starPts.push([cx + Math.cos(a) * R2 * 0.85, cy + Math.sin(a) * R2 * 0.85]);
      }
      for (let i = 0; i < star; i++) {
        const [ax, ay] = starPts[i];
        const [bx, by] = starPts[(i + 2) % star];
        const steps = Math.max(4, Math.ceil(Math.hypot(bx - ax, by - ay)));
        for (let k = 0; k <= steps; k++) {
          setPx(frame, s, ax + ((bx - ax) * k) / steps, ay + ((by - ay) * k) / steps,
            ...paletteColor(params.colors, 0.6), Math.round(150 * pulse));
        }
      }

      // пульс в центре
      const cr = R * 0.12 * pulse;
      const nc = 12;
      for (let i = 0; i < nc; i++) {
        const a = (i / nc) * Math.PI * 2;
        setPx(frame, s, cx + Math.cos(a) * cr, cy + Math.sin(a) * cr, ...paletteColor(params.colors, 0.05), 240);
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
