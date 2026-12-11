export type ThemeMode = "dark" | "light" | "system";
export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "deployme-theme";

// Runs before first paint so the saved theme never flashes.
export const themeInitScript = `(function(){try{var m=localStorage.getItem("${THEME_STORAGE_KEY}");var mode=(m==="light"||m==="dark"||m==="system")?m:"dark";var resolved=mode;if(mode==="system"){resolved=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=resolved;document.documentElement.dataset.themeMode=mode;}catch(e){}})();`;

export function getStoredThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
  } catch {
    // Storage can be unavailable
  }
  return "dark";
}

export function applyTheme(mode: ThemeMode) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable
  }

  let resolved: Theme = "dark";
  if (mode === "system") {
    resolved = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } else {
    resolved = mode;
  }

  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = mode;
  window.dispatchEvent(new CustomEvent("deployme-theme-change", { detail: { mode, resolved } }));
}
