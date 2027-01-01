export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'zorv-theme';

export function resolveTheme(saved: string | null, systemPrefersLight: boolean): Theme {
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  return systemPrefersLight ? 'light' : 'dark';
}

// localStorage throws when the browser blocks site data, so the toggle still
// works for the current visit even if the choice cannot be saved.
function readSavedTheme(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    return;
  }
}

export function getCurrentTheme(): Theme {
  return resolveTheme(readSavedTheme(), window.matchMedia('(prefers-color-scheme: light)').matches);
}
