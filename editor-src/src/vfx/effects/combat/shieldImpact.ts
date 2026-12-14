// Shield Impact — удар по щиту: дуговая рябь по поверхности и искры рикошета
import type { EffectDefinition, Frame } from '../../types';
import { mulberry32, randRange } from '../../rng';
import { createFrame, drawDisc, paletteColor, setPx, DEG } from '../../helpers';

const def: EffectDefinition = {
  id: 'shield-impact',
  name: 'Shield Impact',
  category: 'combat',
  description: 'Удар о магический щит: дуговые кольца ряби и искры',
  defaults: { colors: ['#ffffff', '#9be7ff', '#38b6e3', '#1269a8'], particleCount: 12, frameCount: 10, direction: 0 },
  generate(params): Frame[] {
    const rng = mulberry32(params.seed);
    const s = params.size;
    const frames: Frame[] = [];
    const cx = s / 2;
    const cy = s / 2;
    const shieldR = s * 0.38 * params.power;
    const hitA = params.direction * DEG; // откуда пришёл удар
    const arcHalf = params.spread * DEG * 0.5 + 0.6;

    const sparks = Array.from({ length: params.particleCount }, () => ({
      ang: hitA + randRange(rng, -arcHalf, arcHalf),
      sp: randRange(rng, 0.15, 0.5),
      ph: randRange(rng, 0, 0.2),
    }));

    for (let f = 0; f < params.frameCount; f++) {
      const frame = createFrame(s);
      const t = f / (params.frameCount - 1 || 1);

      // точка удара на поверхности щита
      const hx = cx + Math.cos(hitA) * shieldR;
      const hy = cy + Math.sin(hitA) * shieldR;
      if (t < 0.3) {
        const k = 1 - t / 0.3;
        drawDisc(frame, s, hx, hy, s * 0.08 * k + 1, paletteColor(params.colors, 0), Math.round(255 * k));
      }

      // рябь: дуги, бегущие по поверхности щита от точки удара
      const waves = 2 + Math.round(params.power);
      for (let w = 0; w < waves; w++) {
        const wt = (t - w * 0.18) / (1 - w * 0.18);
        if (wt <= 0 || wt >= 1) continue;
        const span = arcHalf * Math.min(1, wt * 2.5);
        const rr = shieldR * (1 - wt * 0.15);
        const n = Math.max(10, Math.floor(rr * span * 2));
        for (let i = 0; i <= n; i++) {
          const a = hitA - span + (2 * span * i) / n;
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr;
          const edge = Math.sin((i / n) * Math.PI); // ярче в середине дуги
          setPx(frame, s, x, y, ...paletteColor(params.colors, 0.3 + w * 0.25), Math.round(220 * (1 - wt) * edge));
        }
      }

      // постоянный контур щита (слабый)
      const nArc = Math.max(16, Math.floor(shieldR * arcHalf * 2));
      for (let i = 0; i <= nArc; i++) {
        const a = hitA - arcHalf + (2 * arcHalf * i) / nArc;
        setPx(frame, s, cx + Math.cos(a) * shieldR, cy + Math.sin(a) * shieldR,
          ...paletteColor(params.colors, 0.75), Math.round(70 + 50 * Math.sin(t * 6)));
      }

      // искры рикошета
      for (const sp of sparks) {
        const lt = (t - sp.ph) / (1 - sp.ph);
        if (lt <= 0) continue;
        const d = sp.sp * s * lt;
        drawDisc(frame, s, hx + Math.cos(sp.ang) * d, hy + Math.sin(sp.ang) * d - s * 0.1 * lt * lt,
          Math.max(0.5, params.particleSize * (s / 64) * (1 - lt)), paletteColor(params.colors, 0.2 + lt * 0.5),
          Math.round(255 * (1 - lt)));
      }
      frames.push(frame);
    }
    return frames;
  },
};
export default def;
