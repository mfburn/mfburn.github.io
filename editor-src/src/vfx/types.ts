// Базовые типы движка VFX

/** Кадр анимации: RGBA-пиксели размера size*size*4 */
export type Frame = Uint8ClampedArray;

export type EffectSize = 16 | 32 | 64 | 128;

export type EffectCategory = 'combat' | 'elements' | 'environment';

export interface EffectParams {
  /** Размер холста эффекта в пикселях (квадрат) */
  size: EffectSize;
  /** Количество частиц */
  particleCount: number;
  /** Размер частицы в пикселях */
  particleSize: number;
  /** Множитель скорости анимации */
  speed: number;
  /** Направление движения в градусах (0 = вправо, 90 = вниз) */
  direction: number;
  /** Угол распространения в градусах */
  spread: number;
  /** Сила эффекта 0.1..2 */
  power: number;
  /** Цветовая палитра (градиент из 2+ hex-цветов) */
  colors: string[];
  /** Количество кадров анимации */
  frameCount: number;
  /** Кадров в секунду при воспроизведении/экспорте */
  fps: number;
  /** Seed детерминированной генерации */
  seed: number;
}

export interface EffectDefinition {
  id: string;
  name: string;
  category: EffectCategory;
  description: string;
  defaults: Partial<EffectParams>;
  /** Генерация всех кадров эффекта. Должна быть детерминирована по params.seed. */
  generate: (params: EffectParams) => Frame[];
}

export const DEFAULT_PARAMS: EffectParams = {
  size: 64,
  particleCount: 24,
  particleSize: 2,
  speed: 1,
  direction: 0,
  spread: 60,
  power: 1,
  colors: ['#ffffff', '#ffcc44', '#ff5522'],
  frameCount: 12,
  fps: 12,
  seed: 12345,
};

export const EFFECT_SIZES: EffectSize[] = [16, 32, 64, 128];
