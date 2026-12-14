// Диалог экспорта: Sprite Sheet PNG / кадры ZIP / GIF / JSON / Unity
import { useMemo, useState } from 'react';
import { useStore } from '../store/store';
import { useFrames } from '../hooks/useFrames';
import {
  buildSpriteSheet,
  exportSpriteSheetPng,
  exportFramesZip,
  exportGif,
  exportJsonMeta,
  exportUnityJson,
  exportSingleFramePng,
  type SpriteSheetOptions,
} from '../export/exporter';

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const frames = useFrames();
  const params = useStore((s) => s.params);
  const currentFrame = useStore((s) => s.currentFrame);
  const projectName = useStore((s) => s.projectName);

  const [columns, setColumns] = useState(Math.ceil(Math.sqrt(frames.length)));
  const [padding, setPadding] = useState(0);
  const [order, setOrder] = useState<'rows' | 'columns'>('rows');
  const [busy, setBusy] = useState('');

  const name = (projectName || 'pixopunk-vfx').replace(/[^\wа-яё-]+/gi, '_');
  const opts: SpriteSheetOptions = useMemo(
    () => ({ columns, padding, order }),
    [columns, padding, order],
  );

  // превью спрайт-листа
  const previewUrl = useMemo(() => {
    if (frames.length === 0) return '';
    const { canvas } = buildSpriteSheet(frames, params.size, opts);
    return canvas.toDataURL('image/png');
  }, [frames, params.size, opts]);

  const run = async (label: string, fn: () => void | Promise<unknown>) => {
    setBusy(label);
    try {
      await fn();
    } finally {
      setBusy('');
    }
  };

  const sheetMeta = () => {
    const m = buildSpriteSheet(frames, params.size, opts).meta;
    m.fps = params.fps;
    return m;
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Export</h2>
          <button className="btn icon" onClick={onClose} title="Close">
            ×
          </button>
        </div>

        <div className="export-grid">
          <div className="export-preview checker-bg">
            {previewUrl && <img src={previewUrl} alt="Sprite sheet preview" />}
          </div>

          <div className="export-opts">
            <label className="field">
              <span className="field-label">
                Columns <em>{columns}</em>
              </span>
              <input type="range" min={1} max={frames.length || 1} value={Math.min(columns, frames.length || 1)} onChange={(e) => setColumns(Number(e.target.value))} />
            </label>
            <label className="field">
              <span className="field-label">
                Frame padding <em>{padding}px</em>
              </span>
              <input type="range" min={0} max={16} value={padding} onChange={(e) => setPadding(Number(e.target.value))} />
            </label>
            <label className="field">
              <span className="field-label">Frame order</span>
              <div className="seg">
                <button className={`seg-btn${order === 'rows' ? ' on' : ''}`} onClick={() => setOrder('rows')}>
                  Row-major
                </button>
                <button className={`seg-btn${order === 'columns' ? ' on' : ''}`} onClick={() => setOrder('columns')}>
                  Column-major
                </button>
              </div>
            </label>
            <div className="export-info">
              {params.size}×{params.size}px · {frames.length} frames · {params.fps} FPS · transparent background
            </div>
          </div>
        </div>

        <div className="export-buttons">
          <button className="btn primary" disabled={!!busy} onClick={() => run('png', () => exportSpriteSheetPng(frames, params.size, opts, name))}>
            Sprite Sheet PNG
          </button>
          <button className="btn" disabled={!!busy} onClick={() => run('zip', () => exportFramesZip(frames, params.size, name))}>
            Frames → ZIP
          </button>
          <button className="btn" disabled={!!busy} onClick={() => run('gif', () => exportGif(frames, params.size, params.fps, name))}>
            GIF (transparent)
          </button>
          <button className="btn" disabled={!!busy} onClick={() => run('json', () => exportJsonMeta(sheetMeta(), name))}>
            JSON metadata
          </button>
          <button className="btn" disabled={!!busy} onClick={() => run('unity', () => exportUnityJson(sheetMeta(), name))}>
            Unity Sprite Sheet
          </button>
          <button
            className="btn"
            disabled={!!busy}
            onClick={() => run('frame', () => exportSingleFramePng(frames[Math.min(currentFrame, frames.length - 1)], params.size, `${name}-frame${currentFrame + 1}`))}
          >
            Current frame PNG
          </button>
        </div>
        {busy && <div className="export-busy">Exporting: {busy}…</div>}
      </div>
    </div>
  );
}
