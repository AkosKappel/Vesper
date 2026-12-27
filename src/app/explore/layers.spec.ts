import { hiddenLayers, rememberHidden } from './layers';

describe('layers', () => {
  beforeEach(() => localStorage.clear());

  it('shows everything at first and remembers what is hidden', () => {
    expect(hiddenLayers()).toEqual([]);
    rememberHidden(['cities', 'path']);
    expect(hiddenLayers()).toEqual(['cities', 'path']);
  });

  it.each(['{broken', '{}', '["comets"]'])('ignores damaged entries: %s', (saved) => {
    localStorage.setItem('hidden-layers', saved);
    expect(hiddenLayers()).toEqual([]);
  });
});
