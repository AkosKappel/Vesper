/** What Chromium, Firefox and Safari say when a part of the app cannot be loaded. */
const NOT_LOADED = /dynamically imported module|importing a module script failed/i;
/** Milliseconds after a reload in which another one would not help either. */
const PAUSE = 60_000;

/**
 * After a release, the parts that an open tab has not loaded yet are gone. A reload brings the new
 * version. Returns false when a reload would not help: without a connection, or right after one,
 * which is read from the browser because storage for a note can be blocked.
 */
export function reloadForNewVersion(error: unknown, url?: string, page: Window = window): boolean {
  if (!(error instanceof Error && NOT_LOADED.test(error.message))) return false;
  if (!page.navigator.onLine) return false;
  const [loaded] = page.performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (loaded?.type === 'reload' && page.performance.now() < PAUSE) return false;

  // A page that failed to open is not in the address yet.
  const { pathname, search } = page.location;
  if (url && url !== pathname + search) page.history.pushState(null, '', url);
  page.location.reload();
  return true;
}
