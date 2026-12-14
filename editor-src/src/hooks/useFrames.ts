// Хук: текущие кадры эффекта (генерация + ручные правки), мемоизировано
import { useMemo } from 'react';
import { useStore } from '../store/store';
import { generateFrames } from '../vfx/registry';
import type { Frame } from '../vfx/types';

export function useFrames(): Frame[] {
  const effectId = useStore((s) => s.effectId);
  const params = useStore((s) => s.params);
  const frameEdits = useStore((s) => s.frameEdits);

  return useMemo(() => {
    const frames = generateFrames(effectId, params);
    return frames.map((f, i) => frameEdits[i] ?? f);
  }, [effectId, params, frameEdits]);
}

/** Базовый (процедурный) кадр без правок — для onion skin */
export function useBaseFrames(): Frame[] {
  const effectId = useStore((s) => s.effectId);
  const params = useStore((s) => s.params);
  return useMemo(() => generateFrames(effectId, params), [effectId, params]);
}
