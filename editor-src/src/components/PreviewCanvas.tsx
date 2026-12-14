// Центральный Canvas-превью: шахматный фон, nearest-neighbor масштаб,
// onion skin, рисование (карандаш/ластик/пипетка), drag-to-library
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store/store';
import { useFrames } from '../hooks/useFrames';
import { rgbToHex } from '../vfx/helpers';

export function PreviewCanvas() {
  const frames = useFrames();
  const params = useStore((s) => s.params);
  const currentFrame = useStore((s) => s.currentFrame);
  const onionSkin = useStore((s) => s.onionSkin);
  const zoom = useStore((s) => s.zoom);
  const tool = useStore((s) => s.tool);
  const setTool = useStore((s) => s.setTool);
  const setPrimaryColor = useStore((s) => s.setPrimaryColor);
  const beginStroke = useStore((s) => s.beginStroke);
  const paintPixel = useStore((s) => s.paintPixel);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [fit, setFit] = useState(6);

  const size = params.size;
  const frame = frames[Math.min(currentFrame, frames.length - 1)];

  // авто-масштаб: вписать в контейнер
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - 32;
      const h = el.clientHeight - 32;
      setFit(Math.max(1, Math.floor(Math.min(w, h) / size)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);

  const scale = zoom > 0 ? zoom : fit;

  // отрисовка кадра
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = size * scale;
    canvas.height = size * scale;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d')!;
    const img = octx.createImageData(size, size);

    // onion skin: предыдущий и следующий кадры полупрозрачно
    if (onionSkin && frames.length > 1) {
      const prev = frames[(currentFrame - 1 + frames.length) % frames.length];
      const next = frames[(currentFrame + 1) % frames.length];
      for (const [src, alpha, tint] of [[prev, 0.22, 0] as const, [next, 0.22, 1] as const]) {
        for (let i = 0; i < size * size; i++) {
          const a = src[i * 4 + 3];
          if (!a) continue;
          img.data[i * 4] = tint ? 90 : 255;
          img.data[i * 4 + 1] = tint ? 160 : 120;
          img.data[i * 4 + 2] = tint ? 255 : 160;
          img.data[i * 4 + 3] = Math.round(a * alpha);
        }
      }
    }
    // текущий кадр поверх
    for (let i = 0; i < size * size; i++) {
      const a = frame[i * 4 + 3];
      if (!a) continue;
      img.data[i * 4] = frame[i * 4];
      img.data[i * 4 + 1] = frame[i * 4 + 1];
      img.data[i * 4 + 2] = frame[i * 4 + 2];
      img.data[i * 4 + 3] = a;
    }
    octx.putImageData(img, 0, 0);
    ctx.drawImage(off, 0, 0, canvas.width, canvas.height);

    // пиксельная сетка при большом зуме
    if (scale >= 8) {
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < size; i++) {
        ctx.moveTo(i * scale + 0.5, 0);
        ctx.lineTo(i * scale + 0.5, canvas.height);
        ctx.moveTo(0, i * scale + 0.5);
        ctx.lineTo(canvas.width, i * scale + 0.5);
      }
      ctx.stroke();
    }
  }, [frame, frames, currentFrame, onionSkin, size, scale]);

  const toPixel = useCallback(
    (e: React.PointerEvent): [number, number] => {
      const rect = canvasRef.current!.getBoundingClientRect();
      return [
        Math.floor(((e.clientX - rect.left) / rect.width) * size),
        Math.floor(((e.clientY - rect.top) / rect.height) * size),
      ];
    },
    [size],
  );

  const applyTool = useCallback(
    (e: React.PointerEvent) => {
      const [x, y] = toPixel(e);
      if (tool === 'pencil') paintPixel(currentFrame, x, y, false);
      else if (tool === 'eraser') paintPixel(currentFrame, x, y, true);
      else if (tool === 'picker') {
        const i = (y * size + x) * 4;
        if (frame && x >= 0 && y >= 0 && x < size && y < size && frame[i + 3] > 0) {
          setPrimaryColor(rgbToHex(frame[i], frame[i + 1], frame[i + 2]));
          setTool('pencil');
        }
      }
    },
    [toPixel, tool, paintPixel, currentFrame, frame, size, setPrimaryColor, setTool],
  );

  return (
    <div className="preview-wrap" ref={wrapRef}>
      <div className="preview-checker">
        <canvas
          ref={canvasRef}
          className={`preview-canvas tool-${tool}`}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData('application/x-pixopunk-save', '1');
            e.dataTransfer.effectAllowed = 'copy';
          }}
          onPointerDown={(e) => {
            if (tool !== 'picker') beginStroke();
            drawing.current = true;
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            applyTool(e);
          }}
          onPointerMove={(e) => {
            if (drawing.current && tool !== 'picker') applyTool(e);
          }}
          onPointerUp={() => (drawing.current = false)}
          onPointerLeave={() => (drawing.current = false)}
        />
      </div>
      <div className="preview-status">
        <span>
          {size}×{size}px · {scale}x
        </span>
        <span>
          frame {Math.min(currentFrame, frames.length - 1) + 1}/{frames.length}
        </span>
      </div>
    </div>
  );
}
