// Экспорт: Sprite Sheet PNG, отдельные кадры + ZIP, GIF, JSON-метаданные, Unity
import JSZip from 'jszip';
import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import type { Frame } from '../vfx/types';

export interface SpriteSheetOptions {
  columns: number;
  padding: number;
  order: 'rows' | 'columns'; // порядок заполнения: построчно или по колонкам
}

export interface SheetMeta {
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  columns: number;
  rows: number;
  padding: number;
  fps: number;
  frames: { x: number; y: number; w: number; h: number }[];
}

export function frameToCanvas(frame: Frame, size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  img.data.set(frame);
  ctx.putImageData(img, 0, 0);
  return c;
}

export function buildSpriteSheet(
  frames: Frame[],
  size: number,
  opts: SpriteSheetOptions,
): { canvas: HTMLCanvasElement; meta: SheetMeta } {
  const count = frames.length;
  const columns = Math.max(1, Math.min(count, opts.columns));
  const rows = Math.ceil(count / columns);
  const pad = Math.max(0, opts.padding);
  const w = columns * size + (columns + 1) * pad;
  const h = rows * size + (rows + 1) * pad;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;

  const meta: SheetMeta = {
    frameWidth: size,
    frameHeight: size,
    frameCount: count,
    columns,
    rows,
    padding: pad,
    fps: 12,
    frames: [],
  };

  for (let i = 0; i < count; i++) {
    const col = opts.order === 'rows' ? i % columns : Math.floor(i / rows);
    const row = opts.order === 'rows' ? Math.floor(i / columns) : i % rows;
    const x = pad + col * (size + pad);
    const y = pad + row * (size + pad);
    ctx.putImageData(new ImageData(new Uint8ClampedArray(frames[i]), size, size), x, y);
    meta.frames.push({ x, y, w: size, h: size });
  }
  return { canvas, meta };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
  );
}

export async function exportSpriteSheetPng(frames: Frame[], size: number, opts: SpriteSheetOptions, name: string) {
  const { canvas, meta } = buildSpriteSheet(frames, size, opts);
  const blob = await canvasToBlob(canvas);
  downloadBlob(blob, `${name}-spritesheet.png`);
  return meta;
}

export async function exportFramesZip(frames: Frame[], size: number, name: string) {
  const zip = new JSZip();
  const folder = zip.folder(name) ?? zip;
  for (let i = 0; i < frames.length; i++) {
    const blob = await canvasToBlob(frameToCanvas(frames[i], size));
    folder.file(`${name}_${String(i).padStart(3, '0')}.png`, blob);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${name}-frames.zip`);
}

/** GIF с прозрачностью через gifenc (индексированная палитра до 256 цветов) */
export function exportGif(frames: Frame[], size: number, fps: number, name: string) {
  const gif = GIFEncoder();
  const delay = Math.max(20, Math.round(1000 / Math.max(1, fps)));
  for (const frame of frames) {
    // прозрачные пиксели помечаем альфой 0; gifenc quantize учитывает alpha
    const palette = quantize(frame, 256, { format: 'rgba4444' });
    const index = applyPalette(frame, palette, 'rgba4444');
    gif.writeFrame(index, size, size, { palette, delay, transparent: true, dispose: 2 });
  }
  gif.finish();
  const bytes = gif.bytes();
  const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'image/gif' });
  downloadBlob(blob, `${name}.gif`);
}

export function exportJsonMeta(meta: SheetMeta, name: string) {
  const json = JSON.stringify(
    {
      name,
      image: `${name}-spritesheet.png`,
      frameWidth: meta.frameWidth,
      frameHeight: meta.frameHeight,
      frameCount: meta.frameCount,
      columns: meta.columns,
      rows: meta.rows,
      padding: meta.padding,
      fps: meta.fps,
      frames: meta.frames,
    },
    null,
    2,
  );
  downloadBlob(new Blob([json], { type: 'application/json' }), `${name}-meta.json`);
}

/** Unity-совместимый JSON: массив спрайтов с rect для Sprite Editor / скриптовой нарезки */
export function exportUnityJson(meta: SheetMeta, name: string) {
  const sprites = meta.frames.map((f, i) => ({
    name: `${name}_${i}`,
    // Unity считает Y снизу текстуры
    rect: {
      x: f.x,
      y: meta.rows * (meta.frameHeight + meta.padding) + meta.padding - f.y - f.h,
      width: f.w,
      height: f.h,
    },
    pivot: { x: 0.5, y: 0.5 },
    border: { x: 0, y: 0, z: 0, w: 0 },
  }));
  const json = JSON.stringify(
    {
      texture: `${name}-spritesheet.png`,
      textureWidth: meta.columns * (meta.frameWidth + meta.padding) + meta.padding,
      textureHeight: meta.rows * (meta.frameHeight + meta.padding) + meta.padding,
      spriteMode: 'Multiple',
      pixelsPerUnit: meta.frameWidth,
      fps: meta.fps,
      sprites,
    },
    null,
    2,
  );
  downloadBlob(new Blob([json], { type: 'application/json' }), `${name}-unity.json`);
}

export async function exportSingleFramePng(frame: Frame, size: number, name: string) {
  const blob = await canvasToBlob(frameToCanvas(frame, size));
  downloadBlob(blob, `${name}.png`);
}
