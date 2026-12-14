// Правая панель: параметры генерации, палитры, редактор цвета
import { useState } from 'react';
import { useStore } from '../store/store';
import { EFFECT_MAP } from '../vfx/registry';
import { EFFECT_SIZES, type EffectSize } from '../vfx/types';
import { BUILTIN_PALETTES } from '../vfx/palettes';

function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="field">
      <span className="field-label">
        {props.label}
        <em>{props.value}</em>
      </span>
      <div className="field-row">
        <input
          type="range"
          min={props.min}
          max={props.max}
          step={props.step ?? 1}
          value={props.value}
          onChange={(e) => props.onChange(Number(e.target.value))}
        />
        <input
          type="number"
          min={props.min}
          max={props.max}
          step={props.step ?? 1}
          value={props.value}
          onChange={(e) => props.onChange(Number(e.target.value))}
        />
      </div>
    </label>
  );
}

export function SettingsPanel() {
  const st = useStore.getState;
  const params = useStore((s) => s.params);
  const effectId = useStore((s) => s.effectId);
  const customPalettes = useStore((s) => s.customPalettes);
  const primaryColor = useStore((s) => s.primaryColor);
  const secondaryColor = useStore((s) => s.secondaryColor);
  const [paletteName, setPaletteName] = useState('');

  const def = EFFECT_MAP[effectId];
  const allPalettes = [...BUILTIN_PALETTES, ...customPalettes];

  const setColor = (i: number, color: string) => {
    const colors = [...params.colors];
    colors[i] = color;
    st().setParam('colors', colors);
  };
  const addColor = () => st().setParam('colors', [...params.colors, '#ffffff']);
  const removeColor = (i: number) => {
    if (params.colors.length <= 2) return;
    st().setParam('colors', params.colors.filter((_, k) => k !== i));
  };

  return (
    <div className="panel settings-panel">
      <h3>Effect Settings</h3>
      <div className="effect-name">{def?.name}</div>

      <label className="field">
        <span className="field-label">Effect size</span>
        <div className="seg">
          {EFFECT_SIZES.map((sz) => (
            <button
              key={sz}
              className={`seg-btn${params.size === sz ? ' on' : ''}`}
              onClick={() => st().setParam('size', sz as EffectSize)}
            >
              {sz}
            </button>
          ))}
        </div>
      </label>

      <Slider label="Particles" value={params.particleCount} min={1} max={96} onChange={(v) => st().setParam('particleCount', v)} />
      <Slider label="Particle size" value={params.particleSize} min={1} max={8} onChange={(v) => st().setParam('particleSize', v)} />
      <Slider label="Speed" value={params.speed} min={0.25} max={3} step={0.25} onChange={(v) => st().setParam('speed', v)} />
      <Slider label="Direction°" value={params.direction} min={-180} max={180} step={5} onChange={(v) => st().setParam('direction', v)} />
      <Slider label="Spread°" value={params.spread} min={10} max={360} step={5} onChange={(v) => st().setParam('spread', v)} />
      <Slider label="Power" value={params.power} min={0.1} max={2} step={0.1} onChange={(v) => st().setParam('power', v)} />
      <Slider label="Frames" value={params.frameCount} min={1} max={64} onChange={(v) => st().setParam('frameCount', v)} />
      <Slider label="FPS" value={params.fps} min={1} max={30} onChange={(v) => st().setParam('fps', v)} />

      <label className="field">
        <span className="field-label">Generation seed</span>
        <div className="field-row">
          <input
            type="number"
            value={params.seed}
            onChange={(e) => st().setParam('seed', Number(e.target.value) || 0)}
          />
          <button
            className="btn"
            title="New random seed"
            onClick={() => st().setParam('seed', Math.floor(Math.random() * 1e9))}
          >
            🎲
          </button>
        </div>
      </label>

      <h3>Brush colors</h3>
      <div className="brush-colors">
        <label>
          Primary
          <input type="color" value={primaryColor} onChange={(e) => st().setPrimaryColor(e.target.value)} />
        </label>
        <label>
          Secondary
          <input type="color" value={secondaryColor} onChange={(e) => st().setSecondaryColor(e.target.value)} />
        </label>
        <button
          className="btn"
          title="Swap colors"
          onClick={() => {
            const p = st().primaryColor;
            st().setPrimaryColor(st().secondaryColor);
            st().setSecondaryColor(p);
          }}
        >
          ⇄
        </button>
      </div>

      <h3>Effect palette</h3>
      <div
        className="gradient-preview"
        style={{ background: `linear-gradient(90deg, ${params.colors.join(', ')})` }}
      />
      <div className="color-list">
        {params.colors.map((c, i) => (
          <div className="color-item" key={i}>
            <input type="color" value={c} onChange={(e) => setColor(i, e.target.value)} />
            <span>{c}</span>
            <button className="btn tiny" title="Remove color" onClick={() => removeColor(i)} disabled={params.colors.length <= 2}>
              ×
            </button>
          </div>
        ))}
        <button className="btn" onClick={addColor}>
          + Color
        </button>
      </div>

      <h3>Palette presets</h3>
      <div className="palette-grid">
        {allPalettes.map((p) => (
          <button
            key={p.id}
            className="palette-chip"
            title={p.name + (p.builtin ? '' : ' (custom)')}
            onClick={() => st().setParam('colors', [...p.colors])}
          >
            <span className="palette-strip" style={{ background: `linear-gradient(90deg, ${p.colors.join(', ')})` }} />
            <span className="palette-name">{p.name}</span>
            {!p.builtin && (
              <span
                className="palette-del"
                title="Delete palette"
                onClick={(e) => {
                  e.stopPropagation();
                  st().deleteCustomPalette(p.id);
                }}
              >
                ×
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="field-row palette-save">
        <input
          type="text"
          placeholder="Palette name…"
          value={paletteName}
          onChange={(e) => setPaletteName(e.target.value)}
        />
        <button
          className="btn"
          disabled={!paletteName.trim()}
          onClick={() => {
            st().addCustomPalette(paletteName.trim(), [...params.colors]);
            setPaletteName('');
          }}
        >
          Save
        </button>
      </div>
    </div>
  );
}
