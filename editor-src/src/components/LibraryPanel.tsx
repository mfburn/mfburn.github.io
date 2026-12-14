// Левая панель: библиотека эффектов по категориям + пресеты пользователя
import { useRef, useState } from 'react';
import { useStore } from '../store/store';
import { EFFECTS, CATEGORY_NAMES, EFFECT_MAP } from '../vfx/registry';
import { STARTER_PRESETS } from '../vfx/presets';
import { downloadBlob } from '../export/exporter';

export function LibraryPanel() {
  const st = useStore.getState;
  const effectId = useStore((s) => s.effectId);
  const customPresets = useStore((s) => s.customPresets);
  const [tab, setTab] = useState<'effects' | 'presets'>('effects');
  const [dropActive, setDropActive] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const allPresets = [...STARTER_PRESETS, ...customPresets];

  const exportPresets = () => {
    const json = JSON.stringify(customPresets, null, 2);
    downloadBlob(new Blob([json], { type: 'application/json' }), 'pixopunk-presets.json');
  };

  const importPresets = (file: File) => {
    file.text().then((txt) => {
      const n = st().importPresetsJson(txt);
      alert(n > 0 ? `Imported presets: ${n}` : 'Import failed: the file contains no Pixopunk presets');
    });
  };

  const categories = (['combat', 'elements', 'environment'] as const).map((cat) => ({
    cat,
    items: EFFECTS.filter((e) => e.category === cat),
  }));

  return (
    <div className="panel library-panel">
      <div className="seg tabs">
        <button className={`seg-btn${tab === 'effects' ? ' on' : ''}`} onClick={() => setTab('effects')}>
          Effects
        </button>
        <button className={`seg-btn${tab === 'presets' ? ' on' : ''}`} onClick={() => setTab('presets')}>
          Presets
        </button>
      </div>

      {tab === 'effects' && (
        <div className="lib-list">
          {categories.map(({ cat, items }) => (
            <div key={cat}>
              <div className="lib-cat">{CATEGORY_NAMES[cat]}</div>
              {items.map((e) => (
                <button
                  key={e.id}
                  className={`lib-item${e.id === effectId ? ' on' : ''}`}
                  title={e.description}
                  onClick={() => st().selectEffect(e.id)}
                >
                  <span className={`lib-dot cat-${cat}`} />
                  {e.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {tab === 'presets' && (
        <div className="lib-list">
          <div className="preset-actions">
            <button className="btn grow" onClick={() => st().saveCurrentAsPreset(`${EFFECT_MAP[effectId]?.name} variant`)}>
              ★ Save current
            </button>
          </div>
          {allPresets.map((p) => (
            <div key={p.id} className="preset-row">
              <button className="lib-item grow" title={`${EFFECT_MAP[p.effectId]?.name}`} onClick={() => st().applyPreset(p)}>
                <span className={`lib-dot cat-${EFFECT_MAP[p.effectId]?.category ?? 'combat'}`} />
                {p.name}
                {p.custom && <em className="tag">user</em>}
              </button>
              <button className="btn tiny" title="Duplicate" onClick={() => st().duplicatePreset(p.id)}>
                ⧉
              </button>
              {p.custom && (
                <button className="btn tiny danger" title="Delete" onClick={() => st().deletePreset(p.id)}>
                  ×
                </button>
              )}
            </div>
          ))}
          <div className="preset-actions">
            <button className="btn grow" onClick={exportPresets} disabled={customPresets.length === 0}>
              ⤓ Export presets (JSON)
            </button>
            <button className="btn grow" onClick={() => fileRef.current?.click()}>
              ⤒ Import presets
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importPresets(f);
                e.target.value = '';
              }}
            />
          </div>
          <div
            className={`drop-zone${dropActive ? ' active' : ''}`}
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes('application/x-pixopunk-save')) {
                e.preventDefault();
                setDropActive(true);
              }
            }}
            onDragLeave={() => setDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDropActive(false);
              if (e.dataTransfer.getData('application/x-pixopunk-save')) {
                st().saveCurrentAsPreset(`${EFFECT_MAP[effectId]?.name} variant`);
              }
            }}
          >
            Drag the canvas here to save it as a preset
          </div>
        </div>
      )}
    </div>
  );
}
