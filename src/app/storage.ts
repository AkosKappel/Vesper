// What the browser remembers between visits. It can be blocked or full: then the app works all the
// same and only forgets when the page closes.

export function recall(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function remember(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn('Nothing can be remembered', error);
  }
}
