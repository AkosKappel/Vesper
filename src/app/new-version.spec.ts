import { reloadForNewVersion } from './new-version';

const GONE = new TypeError('Failed to fetch dynamically imported module: /chunk-ABCD1234.js');

function tab({ type = 'navigate', age = 5_000, onLine = true } = {}) {
  const reload = vi.fn();
  const pushState = vi.fn();
  const page = {
    navigator: { onLine },
    performance: { getEntriesByType: () => [{ type }], now: () => age },
    location: { pathname: '/', search: '?lat=1', reload },
    history: { pushState },
  } as unknown as Window;
  return { page, reload, pushState };
}

describe('a part of the app that is gone after a release', () => {
  it('reloads the page that should have opened', () => {
    const { page, reload, pushState } = tab();
    expect(reloadForNewVersion(GONE, '/moon?lat=1', page)).toBe(true);
    expect(pushState).toHaveBeenCalledWith(null, '', '/moon?lat=1');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('stays on the same address when only a part of the page is missing', () => {
    const { page, reload, pushState } = tab();
    expect(reloadForNewVersion(GONE, undefined, page)).toBe(true);
    expect(pushState).not.toHaveBeenCalled();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('reloads again only when the last reload was long ago', () => {
    expect(reloadForNewVersion(GONE, '/moon', tab({ type: 'reload' }).page)).toBe(false);
    expect(reloadForNewVersion(GONE, '/moon', tab({ type: 'reload', age: 3.6e6 }).page)).toBe(true);
  });

  it('does not reload offline or after another error', () => {
    expect(reloadForNewVersion(GONE, '/moon', tab({ onLine: false }).page)).toBe(false);
    expect(reloadForNewVersion(new Error('No WebGL'), '/moon', tab().page)).toBe(false);
  });
});
