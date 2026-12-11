"use client";

import { useSyncExternalStore, useCallback } from "react";
import { applyTheme, getStoredThemeMode, type ThemeMode, type Theme } from "@/lib/theme";

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-theme-mode"],
  });
  window.addEventListener("deployme-theme-change", onChange);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("deployme-theme-change", onChange);
    media.removeEventListener("change", onChange);
  };
}

function getModeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  const mode = document.documentElement.dataset.themeMode as ThemeMode | undefined;
  if (mode === "light" || mode === "dark" || mode === "system") {
    return mode;
  }
  return getStoredThemeMode();
}

function getResolvedSnapshot(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerModeSnapshot(): ThemeMode {
  return "dark";
}

function getServerResolvedSnapshot(): Theme {
  return "dark";
}

export function useTheme() {
  const themeMode = useSyncExternalStore(subscribe, getModeSnapshot, getServerModeSnapshot);
  const resolvedTheme = useSyncExternalStore(subscribe, getResolvedSnapshot, getServerResolvedSnapshot);

  const setTheme = useCallback((mode: ThemeMode) => {
    applyTheme(mode);
  }, []);

  return {
    themeMode,
    resolvedTheme,
    setTheme,
  };
}
