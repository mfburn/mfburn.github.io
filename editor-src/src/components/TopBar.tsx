// Верхняя панель: имя проекта, Undo/Redo, сохранение, экспорт, Randomize, сброс
import { useRef } from 'react';
import { useStore } from '../store/store';
import { downloadBlob } from '../export/exporter';

export function TopBar({ onExport }: { onExport: () => void }) {
  const st = useStore.getState;
  const projectName = useStore((s) => s.projectName);
  const past = useStore((s) => s.past);
  const future = useStore((s) => s.future);
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <header className="topbar">
      <a className="back-link" href="../index.html" title="Вернуться на главную MFBURN">← MFBURN</a>
      <div className="brand">
        <span className="brand-logo">▚</span>
        <span className="brand-name">Pixopunk</span>
        <span className="brand-sub">Pixel VFX Studio</span>
      </div>

      <input
        className="project-name"
        value={projectName}
        onChange={(e) => st().setProjectName(e.target.value)}
        title="Project name"
        spellCheck={false}
      />

      <div className="topbar-actions">
        <button className="btn icon" title="Undo (Ctrl+Z)" disabled={past.length === 0} onClick={() => st().undo()}>
          ↶
        </button>
        <button className="btn icon" title="Redo (Ctrl+Y)" disabled={future.length === 0} onClick={() => st().redo()}>
          ↷
        </button>
        <span className="sep" />
        <button className="btn" title="Random effect variation" onClick={() => st().randomize()}>
          🎲 Randomize
        </button>
        <span className="sep" />
        <button
          className="btn"
          title="Save project as JSON"
          onClick={() => downloadBlob(new Blob([st().saveProjectJson()], { type: 'application/json' }), `${projectName || 'pixopunk'}.pixopunk.json`)}
        >
          💾 Save
        </button>
        <button className="btn" title="Load project from JSON" onClick={() => fileRef.current?.click()}>
          📂 Open
        </button>
        <button
          className="btn"
          title="Reset project"
          onClick={() => {
            if (confirm('Reset project to default settings?')) st().resetProject();
          }}
        >
          ⟲ Reset
        </button>
        <button className="btn primary" onClick={onExport}>
          ⤓ Export
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              f.text().then((txt) => {
                if (!st().loadProjectJson(txt)) alert('Not a Pixopunk project file');
              });
            }
            e.target.value = '';
          }}
        />
      </div>
    </header>
  );
}
