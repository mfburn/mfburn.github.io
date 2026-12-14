// Низкоуровневые помощники рисования пикселей в кадр (RGBA-буфер)
import type { Frame } from './types';

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const p = (x: number) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`;
}

/** Цвет из градиента палитры, t в [0..1] */
export function paletteColor(colors: string[], t: number): [number, number, number] {
  if (colors.length === 0) return [255, 255, 255];
  if (colors.length === 1) return hexToRgb(colors[0]);
  const x = Math.max(0, Math.min(1, t)) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(x));
  const f = x - i;
  const a = hexToRgb(colors[i]);
  const b = hexToRgb(colors[i + 1]);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

export function createFrame(size: number): Frame {
  return new Uint8ClampedArray(size * size * 4);
}

export function setPx(
  frame: Frame,
  size: number,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a = 255,
): void {
  const xi = x | 0;
  const yi = y | 0;
  if (xi < 0 || yi < 0 || xi >= size || yi >= size || a <= 0) return;
  const i = (yi * size + xi) * 4;
  if (a >= 255 || frame[i + 3] === 0) {
    frame[i] = r;
    frame[i + 1] = g;
    frame[i + 2] = b;
    frame[i + 3] = Math.max(frame[i + 3], a);
  } else {
    // альфа-смешивание поверх существующего пикселя
    const sa = a / 255;
    const da = frame[i + 3] / 255;
    const oa = sa + da * (1 - sa);
    frame[i] = (r * sa + frame[i] * da * (1 - sa)) / oa;
    frame[i + 1] = (g * sa + frame[i + 1] * da * (1 - sa)) / oa;
    frame[i + 2] = (b * sa + frame[i + 2] * da * (1 - sa)) / oa;
    frame[i + 3] = oa * 255;
  }
}

/** Закрашенный диск радиуса rad с центром (cx,cy) */
export function drawDisc(
  frame: Frame,
  size: number,
  cx: number,
  cy: number,
  rad: number,
  color: [number, number, number],
  alpha = 255,
): void {
  const r2 = rad * rad;
  for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) {
    for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) setPx(frame, size, x, y, color[0], color[1], color[2], alpha);
    }
  }
}

/** Линия Брезенхема с толщиной th (в пикселях) */
export function drawLine(
  frame: Frame,
  size: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: [number, number, number],
  th = 1,
  alpha = 255,
): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    if (th <= 1) {
      setPx(frame, size, x, y, color[0], color[1], color[2], alpha);
    } else {
      drawDisc(frame, size, x, y, th / 2, color, alpha);
    }
  }
}

/** Окружность (контур) */
export function drawRing(
  frame: Frame,
  size: number,
  cx: number,
  cy: number,
  rad: number,
  color: [number, number, number],
  th = 1,
  alpha = 255,
  dashRatio = 1, // <1 => пунктирная дуга
  angleOffset = 0,
): void {
  if (rad < 0.5) {
    setPx(frame, size, cx, cy, color[0], color[1], color[2], alpha);
    return;
  }
  const n = Math.max(12, Math.ceil(rad * 8));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + angleOffset;
    if (dashRatio < 1 && ((i / n) % 1) > dashRatio && Math.floor((i / n) * 8) % 2 === 0) continue;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (th <= 1) setPx(frame, size, x, y, color[0], color[1], color[2], alpha);
    else drawDisc(frame, size, x, y, th / 2, color, alpha);
  }
}

/** Размер частицы в пикселях с учётом scale эффекта */
export function px(v: number): number {
  return Math.max(1, Math.round(v));
}

export const DEG = Math.PI / 180;
