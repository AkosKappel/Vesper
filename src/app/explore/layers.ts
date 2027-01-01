import { recall, remember } from '../storage';

export const LAYERS = ['places', 'cities', 'polarLights', 'path', 'shadow'] as const;
/** Something that can be shown on a globe or left out. */
export type Layer = (typeof LAYERS)[number];

const KEY = 'hidden-layers';

/** Hidden ones are kept instead of shown ones, so that a new layer starts visible. */
export function hiddenLayers(): Layer[] {
  try {
    const saved: unknown = JSON.parse(recall(KEY) ?? '[]');
    return Array.isArray(saved) ? LAYERS.filter((layer) => saved.includes(layer)) : [];
  } catch {
    return [];
  }
}

export const rememberHidden = (layers: Layer[]) => remember(KEY, JSON.stringify(layers));
