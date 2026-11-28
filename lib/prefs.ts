// Tiny remembered preferences (like the last subject you viewed).
// Browser storage can be blocked (private windows, embedded views), so never let it crash the app.
export function getPref(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function setPref(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}
