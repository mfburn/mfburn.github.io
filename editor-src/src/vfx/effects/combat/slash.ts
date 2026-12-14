// Slash / Sword Swing — дуга взмаха меча, проходящая по направлению удара
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'slash',
  name: 'Slash / Sword Swing',
  category: 'combat',
  description: 'Дуговой взмах клинка с ярким следом',
  defaults: { colors: ['#ffffff', '#cfe8ff', '#5ea8ff'], particleCount: 14, spread: 110, frameCount: 8 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const radius = s * 0.42 * params.power;
    const arc = params.spread * DEG;
    const base = params.direction * DEG;
    const th = Math.max(1, params.particleSize * (s / 64));

    // блики-частицы, появляющиеся вдоль дуги
    const sparks = Array.from({ length: params.particleCount }, () => ({
      along: randRange(rng, 0, 1),
      off: randRange(rng, -s * 0.05, s * 0.05),
      sp: randRange(rng, 0.6, 1.4),
      size: randRange(rng, 0.5, 1),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);
      const head = base - arc / 2 + arc * t; // передняя кромка взмаха
      const tail = head - arc * 0.45; // длина видимого следа

      // основной след клинка: от tail до head с затуханием
      const steps = Math.max(16, s * 2);
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const a = tail + (head - tail) * k;
        const fade = k; // ярче к передней кромке
        const col = paletteColor(params.colors, fade);
        const rr = radius * (0.75 + 0.25 * k);
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        const alpha = Math.round(120 + 135 * k);
        drawDisc(frame, s, x, y, th * (0.5 + fade), col, alpha);
      }
      // передняя вспышка
      const hx = cx + Math.cos(head) * radius;
      const hy = cy + Math.sin(head) * radius;
      drawDisc(frame, s, hx, hy, th * 1.6, paletteColor(params.colors, 0), 255);

      // блики
      for (const sp of sparks) {
        const life = t * sp.sp - sp.along;
        if (life < 0 || life > 1) continue;
        const a = base - arc / 2 + arc * sp.along;
        const rr = radius + sp.off;
        const x = cx + Math.cos(a) * rr + Math.cos(a) * life * s * 0.1;
        const y = cy + Math.sin(a) * rr + Math.sin(a) * life * s * 0.1;
        const col = paletteColor(params.colors, 1 - life);
        drawDisc(frame, s, x, y, th * sp.size * (1 - life * 0.7), col, Math.round(255 * (1 - life)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
