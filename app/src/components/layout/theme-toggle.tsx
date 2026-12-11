"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, type Theme } from "@/lib/theme";
import { MoonIcon, SunIcon } from "@/components/icons";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  window.addEventListener("deployme-theme-change", onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener("deployme-theme-change", onChange);
  };
}

function getSnapshot(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): Theme {
  return "dark";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const currentTheme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const nextTheme: Theme = currentTheme === "dark" ? "light" : "dark";

  function toggle() {
    applyTheme(nextTheme);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
      className={`relative inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-foreground shadow-xs transition-all duration-200 hover:bg-surface-hover hover:border-border-strong focus-visible:outline-2 focus-visible:outline-primary active:scale-95 ${className}`}
    >
      {currentTheme === "dark" ? (
        <SunIcon className="size-4 text-amber-400 transition-transform duration-200 hover:rotate-45" />
      ) : (
        <MoonIcon className="size-4 text-indigo-600 transition-transform duration-200 hover:-rotate-12" />
      )}
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}
