// Центральное хранилище Pixopunk: Zustand + Undo/Redo + автосохранение
import { create } from 'zustand';
import type { EffectParams, Frame } from '../vfx/types';
import { DEFAULT_PARAMS } from '../vfx/types';
import { makeParams, generateFrames, EFFECT_MAP } from '../vfx/registry';
import type { Preset } from '../vfx/presets';
import { STARTER_PRESETS } from '../vfx/presets';
import type { Palette } from '../vfx/palettes';
import { hexToRgb } from '../vfx/helpers';

export type Tool = 'pencil' | 'eraser' | 'picker';

interface Snapshot {
  effectId: string;
  params: EffectParams;
  frameEdits: Record<number, Frame>;
}

interface PixopunkState {
  projectName: string;
  effectId: string;
  params: EffectParams;
  frameEdits: Record<number, Frame>;
  currentFrame: number;
  playing: boolean;
  loop: boolean;
  onionSkin: boolean;
  zoom: number;
  tool: Tool;
  primaryColor: string;
  secondaryColor: string;
  customPresets: Preset[];
  customPalettes: Palette[];
  past: Snapshot[];
  future: Snapshot[];

  setProjectName: (name: string) => void;
  selectEffect: (effectId: string) => void;
  setParam: <K extends keyof EffectParams>(key: K, value: EffectParams[K]) => void;
  setParams: (patch: Partial<EffectParams>) => void;
  randomize: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  setCurrentFrame: (i: number) => void;
  setPlaying: (v: boolean) => void;
  setLoop: (v: boolean) => void;
  setOnionSkin: (v: boolean) => void;
  setZoom: (z: number) => void;
  setTool: (t: Tool) => void;
  setPrimaryColor: (c: string) => void;
  setSecondaryColor: (c: string) => void;

  beginStroke: () => void;
  paintPixel: (frameIdx: number, x: number, y: number, erase: boolean) => void;
  addFrame: () => void;
  removeFrame: (i: number) => void;

  saveCurrentAsPreset: (name: string) => void;
  applyPreset: (preset: Preset) => void;
  deletePreset: (id: string) => void;
  duplicatePreset: (id: string) => void;
  importPresetsJson: (json: string) => number;
  addCustomPalette: (name: string, colors: string[]) => void;
  deleteCustomPalette: (id: string) => void;

  saveProjectJson: () => string;
  loadProjectJson: (json: string) => boolean;
  resetProject: () => void;
}

const LS_KEY = 'pixopunk-project-v1';
const LS_PRESETS = 'pixopunk-presets-v1';
const LS_PALETTES = 'pixopunk-palettes-v1';

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
function loadLSArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const snap = (st: PixopunkState): Snapshot => ({
  effectId: st.effectId,
  params: { ...st.params, colors: [...st.params.colors] },
  frameEdits: Object.fromEntries(Object.entries(st.frameEdits).map(([k, v]) => [k, v.slice()])),
});

const initial = loadLS(`${LS_KEY}-state`, {
  projectName: 'Untitled VFX',
  effectId: 'slash',
  params: makeParams('slash'),
} as { projectName: string; effectId: string; params: EffectParams });

export const useStore = create<PixopunkState>((set, get) => {
  /** Снимок в стек undo перед мутацией */
  const pushHistory = () => {
    const st = get();
    set({ past: [...st.past.slice(-49), snap(st)], future: [] });
  };

  return {
    projectName: initial.projectName,
    effectId: EFFECT_MAP[initial.effectId] ? initial.effectId : 'slash',
    params: { ...DEFAULT_PARAMS, ...initial.params },
    frameEdits: {},
    currentFrame: 0,
    playing: true,
    loop: true,
    onionSkin: false,
    zoom: 0, // 0 = авто (вписать)
    tool: 'pencil',
    primaryColor: '#ffffff',
    secondaryColor: '#ff5522',
    customPresets: loadLSArray<Preset>(LS_PRESETS),
    customPalettes: loadLSArray<Palette>(LS_PALETTES),
    past: [],
    future: [],

    setProjectName: (name) => set({ projectName: name }),

    selectEffect: (effectId) => {
      if (!EFFECT_MAP[effectId]) return;
      pushHistory();
      set({ effectId, params: makeParams(effectId), frameEdits: {}, currentFrame: 0 });
    },

    setParam: (key, value) => {
      pushHistory();
      set((st) => ({ params: { ...st.params, [key]: value }, frameEdits: {}, currentFrame: 0 }));
    },

    setParams: (patch) => {
      pushHistory();
      set((st) => ({ params: { ...st.params, ...patch }, frameEdits: {}, currentFrame: 0 }));
    },

    randomize: () => {
      const st = get();
      pushHistory();
      const seed = Math.floor(Math.random() * 1e9);
      // лёгкая вариация параметров + новый seed
      const vary = (v: number, lo: number, hi: number) =>
        Math.max(lo, Math.min(hi, Math.round(v * (0.8 + Math.random() * 0.4))));
      set({
        params: {
          ...st.params,
          seed,
          particleCount: vary(st.params.particleCount, 2, 96),
          spread: vary(st.params.spread, 20, 180),
          power: Math.max(0.3, Math.min(2, st.params.power * (0.85 + Math.random() * 0.3))),
        },
        frameEdits: {},
        currentFrame: 0,
      });
    },

    undo: () => {
      const st = get();
      if (st.past.length === 0) return;
      const prev = st.past[st.past.length - 1];
      set({
        past: st.past.slice(0, -1),
        future: [...st.future, snap(st)],
        effectId: prev.effectId,
        params: prev.params,
        frameEdits: prev.frameEdits,
        currentFrame: 0,
      });
    },

    redo: () => {
      const st = get();
      if (st.future.length === 0) return;
      const next = st.future[st.future.length - 1];
      set({
        future: st.future.slice(0, -1),
        past: [...st.past, snap(st)],
        effectId: next.effectId,
        params: next.params,
        frameEdits: next.frameEdits,
        currentFrame: 0,
      });
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    setCurrentFrame: (i) => set({ currentFrame: i }),
    setPlaying: (v) => set({ playing: v }),
    setLoop: (v) => set({ loop: v }),
    setOnionSkin: (v) => set({ onionSkin: v }),
    setZoom: (z) => set({ zoom: z }),
    setTool: (t) => set({ tool: t }),
    setPrimaryColor: (c) => set({ primaryColor: c }),
    setSecondaryColor: (c) => set({ secondaryColor: c }),

    beginStroke: () => pushHistory(),

    paintPixel: (frameIdx, x, y, erase) => {
      const st = get();
      const size = st.params.size;
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      const base = st.frameEdits[frameIdx] ?? (() => {
        const frames = generateFrames(st.effectId, st.params);
        return frames[Math.min(frameIdx, frames.length - 1)] ?? new Uint8ClampedArray(size * size * 4);
      })();
      const copy = st.frameEdits[frameIdx] ? st.frameEdits[frameIdx].slice() : base.slice();
      const i = (Math.floor(y) * size + Math.floor(x)) * 4;
      if (erase) {
        copy[i + 3] = 0;
      } else {
        const [r, g, b] = hexToRgb(st.primaryColor);
        copy[i] = r; copy[i + 1] = g; copy[i + 2] = b; copy[i + 3] = 255;
      }
      set({ frameEdits: { ...st.frameEdits, [frameIdx]: copy } });
    },

    addFrame: () => {
      const st = get();
      pushHistory();
      set({ params: { ...st.params, frameCount: Math.min(64, st.params.frameCount + 1) } });
    },

    removeFrame: (i) => {
      const st = get();
      if (st.params.frameCount <= 1) return;
      pushHistory();
      const edits: Record<number, Frame> = {};
      for (const [k, v] of Object.entries(st.frameEdits)) {
        const n = Number(k);
        if (n < i) edits[n] = v;
        else if (n > i) edits[n - 1] = v;
      }
      set({
        params: { ...st.params, frameCount: st.params.frameCount - 1 },
        frameEdits: edits,
        currentFrame: Math.max(0, Math.min(st.currentFrame, st.params.frameCount - 2)),
      });
    },

    saveCurrentAsPreset: (name) => {
      const st = get();
      const preset: Preset = {
        id: `user-${Date.now()}`,
        name: name || `${EFFECT_MAP[st.effectId]?.name ?? 'Effect'} custom`,
        effectId: st.effectId,
        params: { ...st.params, colors: [...st.params.colors] },
        custom: true,
        createdAt: Date.now(),
      };
      const customPresets = [...st.customPresets, preset];
      localStorage.setItem(LS_PRESETS, JSON.stringify(customPresets));
      set({ customPresets });
    },

    applyPreset: (preset) => {
      if (!EFFECT_MAP[preset.effectId]) return;
      pushHistory();
      set({
        effectId: preset.effectId,
        params: makeParams(preset.effectId, preset.params),
        frameEdits: {},
        currentFrame: 0,
      });
    },

    deletePreset: (id) => {
      const customPresets = get().customPresets.filter((p) => p.id !== id);
      localStorage.setItem(LS_PRESETS, JSON.stringify(customPresets));
      set({ customPresets });
    },

    duplicatePreset: (id) => {
      const st = get();
      const all = [...STARTER_PRESETS, ...st.customPresets];
      const src = all.find((p) => p.id === id);
      if (!src) return;
      const copy: Preset = {
        ...src,
        id: `user-${Date.now()}`,
        name: `${src.name} copy`,
        params: { ...src.params, colors: [...src.params.colors] },
        custom: true,
        createdAt: Date.now(),
      };
      const customPresets = [...st.customPresets, copy];
      localStorage.setItem(LS_PRESETS, JSON.stringify(customPresets));
      set({ customPresets });
    },

    importPresetsJson: (json) => {
      try {
        const arr = JSON.parse(json);
        if (!Array.isArray(arr)) return 0;
        const st = get();
        const valid: Preset[] = arr
          .filter((p) => p && typeof p.effectId === 'string' && EFFECT_MAP[p.effectId] && p.params)
          .map((p, i) => ({
            id: `user-${Date.now()}-${i}`,
            name: String(p.name ?? 'Imported'),
            effectId: p.effectId,
            params: makeParams(p.effectId, p.params),
            custom: true,
            createdAt: Date.now(),
          }));
        const customPresets = [...st.customPresets, ...valid];
        localStorage.setItem(LS_PRESETS, JSON.stringify(customPresets));
        set({ customPresets });
        return valid.length;
      } catch {
        return 0;
      }
    },

    addCustomPalette: (name, colors) => {
      const customPalettes = [...get().customPalettes, { id: `pal-${Date.now()}`, name, colors }];
      localStorage.setItem(LS_PALETTES, JSON.stringify(customPalettes));
      set({ customPalettes });
    },

    deleteCustomPalette: (id) => {
      const customPalettes = get().customPalettes.filter((p) => p.id !== id);
      localStorage.setItem(LS_PALETTES, JSON.stringify(customPalettes));
      set({ customPalettes });
    },

    saveProjectJson: () => {
      const st = get();
      return JSON.stringify(
        {
          app: 'pixopunk',
          version: 1,
          projectName: st.projectName,
          effectId: st.effectId,
          params: st.params,
          customPresets: st.customPresets,
          customPalettes: st.customPalettes,
        },
        null,
        2,
      );
    },

    loadProjectJson: (json) => {
      try {
        const data = JSON.parse(json);
        if (data?.app !== 'pixopunk' || !EFFECT_MAP[data.effectId]) return false;
        pushHistory();
        set({
          projectName: String(data.projectName ?? 'Untitled VFX'),
          effectId: data.effectId,
          params: makeParams(data.effectId, data.params),
          customPresets: Array.isArray(data.customPresets) ? data.customPresets : get().customPresets,
          customPalettes: Array.isArray(data.customPalettes) ? data.customPalettes : get().customPalettes,
          frameEdits: {},
          currentFrame: 0,
        });
        return true;
      } catch {
        return false;
      }
    },

    resetProject: () => {
      pushHistory();
      set({
        projectName: 'Untitled VFX',
        effectId: 'slash',
        params: makeParams('slash'),
        frameEdits: {},
        currentFrame: 0,
        zoom: 0,
        tool: 'pencil',
        primaryColor: '#ffffff',
        secondaryColor: '#ff5522',
      });
    },
  };
});

// Автосохранение состояния проекта (debounce)
let saveTimer: ReturnType<typeof setTimeout> | undefined;
useStore.subscribe((st) => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(
        `${LS_KEY}-state`,
        JSON.stringify({ projectName: st.projectName, effectId: st.effectId, params: st.params }),
      );
    } catch {
      /* переполнение localStorage — игнорируем */
    }
  }, 500);
});

export { STARTER_PRESETS };
