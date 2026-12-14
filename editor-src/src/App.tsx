import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { LibraryPanel } from './components/LibraryPanel';
import { PreviewCanvas } from './components/PreviewCanvas';
import { SettingsPanel } from './components/SettingsPanel';
import { Timeline } from './components/Timeline';
import { ExportDialog } from './components/ExportDialog';
import { useStore } from './store/store';
import './App.css';

export default function App() {
  const [exportOpen, setExportOpen] = useState(false);

  // горячие клавиши: Ctrl+Z / Ctrl+Y, Space — play/pause
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      const st = useStore.getState();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) {
        e.preventDefault();
        st.redo();
      } else if (e.code === 'Space' && !typing) {
        e.preventDefault();
        st.setPlaying(!st.playing);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="app-shell">
      <TopBar onExport={() => setExportOpen(true)} />
      <div className="app-body">
        <LibraryPanel />
        <main className="center-area">
          <PreviewCanvas />
        </main>
        <SettingsPanel />
      </div>
      <Timeline />
      {exportOpen && <ExportDialog onClose={() => setExportOpen(false)} />}
    </div>
  );
}
