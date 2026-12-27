import { ApplicationRef, inject, isDevMode } from '@angular/core';

/** Starts the service worker and tells it what this first visit has already loaded. */
export async function enableOffline(): Promise<void> {
  if (isDevMode() || !('serviceWorker' in navigator)) return;
  const app = inject(ApplicationRef);
  // Afterwards, so that it does not compete with the first calculation.
  await app.whenStable();
  try {
    await navigator.serviceWorker.register('/sw.js');
    const { active } = await navigator.serviceWorker.ready;
    const loaded = performance.getEntriesByType('resource').map(({ name }) => name);
    active?.postMessage([
      location.origin + '/',
      // Other pages ask for these only when they are opened.
      location.origin + '/stars.json',
      location.origin + '/moon.webp',
      location.origin + '/world.svg',
      ...loaded,
    ]);
  } catch (error) {
    // The app works without it, only not without a connection.
    console.warn('Offline use is not available', error);
  }
}
