// Нижняя панель: Timeline кадров, воспроизведение, FPS, зум, инструменты рисования
import { useEffect, useRef } from 'react';
import { useStore } from '../store/store';
import { useFrames } from '../hooks/useFrames';

function FrameThumb({ frame, size, active, index }: { frame: Uint8ClampedArray; size: number; active: boolean; index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const setCurrentFrame = useStore((s) => s.setCurrentFrame);
  const setPlaying = useStore((s) => s.setPlaying);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    c.width = size;
    c.height = size;
    const img = ctx.createImageData(size, size);
    img.data.set(frame);
    ctx.putImageData(img, 0, 0);
  }, [frame, size]);

  return (
    <canvas
      ref={ref}
      className={`tl-thumb${active ? ' active' : ''}`}
      title={`Frame ${index + 1}`}
      onClick={() => {
        setCurrentFrame(index);
        setPlaying(false);
      }}
    />
  );
}

export function Timeline() {
  const frames = useFrames();
  const params = useStore((s) => s.params);
  const currentFrame = useStore((s) => s.currentFrame);
  const playing = useStore((s) => s.playing);
  const loop = useStore((s) => s.loop);
  const onionSkin = useStore((s) => s.onionSkin);
  const zoom = useStore((s) => s.zoom);
  const tool = useStore((s) => s.tool);
  const st = useStore.getState;

  // цикл воспроизведения
  useEffect(() => {
    if (!playing) return;
    const iv = setInterval(() => {
      const s = st();
      const count = frames.length;
      if (count === 0) return;
      let next = s.currentFrame + 1;
      if (next >= count) {
        if (s.loop) next = 0;
        else {
          s.setPlaying(false);
          return;
        }
      }
      s.setCurrentFrame(next);
    }, 1000 / Math.max(1, params.fps));
    return () => clearInterval(iv);
  }, [playing, params.fps, frames.length, st]);

  const removeCurrent = () => st().removeFrame(currentFrame);

  return (
    <div className="timeline">
      <div className="tl-controls">
        <button className="btn icon" title={playing ? 'Pause' : 'Play'} onClick={() => st().setPlaying(!playing)}>
          {playing ? '❚❚' : '▶'}
        </button>
        <button
          className={`btn icon${loop ? ' on' : ''}`}
          title="Loop"
          onClick={() => st().setLoop(!loop)}
        >
          ⟳
        </button>
        <button
          className={`btn icon${onionSkin ? ' on' : ''}`}
          title="Onion skin (neighboring frames)"
          onClick={() => st().setOnionSkin(!onionSkin)}
        >
          ◐
        </button>
        <span className="sep" />
        <label className="mini-field">
          FPS
          <input
            type="number"
            min={1}
            max={30}
            value={params.fps}
            onChange={(e) => st().setParam('fps', Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
          />
        </label>
        <label className="mini-field">
          Frames
          <input
            type="number"
            min={1}
            max={64}
            value={params.frameCount}
            onChange={(e) => st().setParam('frameCount', Math.max(1, Math.min(64, Number(e.target.value) || 1)))}
          />
        </label>
        <label className="mini-field">
          Dur.
          <input
            type="number"
            min={0.1}
            max={10}
            step={0.1}
            value={Math.round((params.frameCount / params.fps) * 10) / 10}
            title="Duration in seconds (adjusts frame count)"
            onChange={(e) => {
              const d = Math.max(0.1, Math.min(10, Number(e.target.value) || 1));
              st().setParam('frameCount', Math.max(1, Math.min(64, Math.round(d * params.fps))));
            }}
          />
        </label>
        <span className="sep" />
        <label className="mini-field">
          Zoom
          <select value={zoom} onChange={(e) => st().setZoom(Number(e.target.value))}>
            <option value={0}>Fit</option>
            {[1, 2, 3, 4, 6, 8, 12, 16, 20].map((z) => (
              <option key={z} value={z}>
                {z}x
              </option>
            ))}
          </select>
        </label>
        <span className="sep" />
        {(['pencil', 'eraser', 'picker'] as const).map((t) => (
          <button
            key={t}
            className={`btn icon${tool === t ? ' on' : ''}`}
            title={t === 'pencil' ? 'Pencil' : t === 'eraser' ? 'Eraser' : 'Picker'}
            onClick={() => st().setTool(t)}
          >
            {t === 'pencil' ? '✎' : t === 'eraser' ? '⌫' : '💧'}
          </button>
        ))}
      </div>

      <div className="tl-frames">
        {frames.map((f, i) => (
          <FrameThumb key={i} frame={f} size={params.size} active={i === currentFrame} index={i} />
        ))}
        <button className="btn tl-add" title="Add frame" onClick={() => st().addFrame()}>
          +
        </button>
        <button
          className="btn tl-del"
          title="Delete current frame"
          onClick={removeCurrent}
          disabled={frames.length <= 1}
        >
          −
        </button>
      </div>
    </div>
  );
}
