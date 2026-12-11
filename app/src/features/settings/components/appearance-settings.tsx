"use client";

import { useTheme } from "@/lib/use-theme";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "@/components/icons";

export function AppearanceSettings() {
  const { themeMode, resolvedTheme, setTheme } = useTheme();

  return (
    <section aria-labelledby="appearance-heading" className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
        <h2 id="appearance-heading" className="text-lg font-bold text-foreground">
          Interface Theme
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Select your preferred visual style. Choose deep obsidian black, clean
          architectural off-white, or automatically match your system settings.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`relative flex flex-col rounded-xl border p-5 text-left transition-all ${
              themeMode === "dark"
                ? "border-primary bg-primary-subtle ring-2 ring-primary/30"
                : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover"
            }`}
          >
            <div className="mb-4 h-24 w-full rounded-lg border border-[#1e212d] bg-[#090a0f] p-3 shadow-inner">
              <div className="mb-2 h-3 w-16 rounded-sm bg-[#171924]" />
              <div className="mb-1.5 flex h-6 w-full items-center rounded border border-[#1e212d] bg-[#10121a] px-2">
                <div className="h-2 w-8 rounded-full bg-[#6366f1]" />
              </div>
              <div className="h-2 w-20 rounded bg-[#272b3e]" />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MoonIcon className="size-4 text-indigo-400" />
                <span className="font-semibold text-foreground">Dark Mode</span>
              </div>
              {themeMode === "dark" ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  <CheckIcon className="size-3" />
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Deep obsidian black palette with high contrast and electric indigo accents.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`relative flex flex-col rounded-xl border p-5 text-left transition-all ${
              themeMode === "light"
                ? "border-primary bg-primary-subtle ring-2 ring-primary/30"
                : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover"
            }`}
          >
            <div className="mb-4 h-24 w-full rounded-lg border border-[#ded9cf] bg-[#f8f7f4] p-3 shadow-inner">
              <div className="mb-2 h-3 w-16 rounded-sm bg-[#ded9cf]" />
              <div className="mb-1.5 flex h-6 w-full items-center rounded border border-[#ded9cf] bg-[#ffffff] px-2">
                <div className="h-2 w-8 rounded-full bg-[#4f46e5]" />
              </div>
              <div className="h-2 w-20 rounded bg-[#e0dcd2]" />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SunIcon className="size-4 text-amber-500" />
                <span className="font-semibold text-foreground">Light Mode</span>
              </div>
              {themeMode === "light" ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  <CheckIcon className="size-3" />
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Warm architectural off-white canvas with crisp elevated white panels and royal indigo accents.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setTheme("system")}
            className={`relative flex flex-col rounded-xl border p-5 text-left transition-all ${
              themeMode === "system"
                ? "border-primary bg-primary-subtle ring-2 ring-primary/30"
                : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover"
            }`}
          >
            <div className="mb-4 flex h-24 w-full overflow-hidden rounded-lg border border-border shadow-inner">
              <div className="w-1/2 bg-[#090a0f] p-3">
                <div className="mb-2 h-3 w-8 rounded-sm bg-[#171924]" />
                <div className="h-5 w-full rounded border border-[#1e212d] bg-[#10121a]" />
              </div>
              <div className="w-1/2 bg-[#f8f7f4] p-3">
                <div className="mb-2 h-3 w-8 rounded-sm bg-[#ded9cf]" />
                <div className="h-5 w-full rounded border border-[#ded9cf] bg-[#ffffff]" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MonitorIcon className="size-4 text-primary" />
                <span className="font-semibold text-foreground">System</span>
              </div>
              {themeMode === "system" ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  <CheckIcon className="size-3" />
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Automatically match your device&apos;s OS light or dark appearance mode.
            </p>
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-surface-secondary p-4 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Current Active Theme: </span>
          {resolvedTheme === "dark" ? "Obsidian Dark (#090a0f)" : "Architectural Off-White (#f8f7f4)"}{" "}
          {themeMode === "system" ? "(Driven by OS preferences)" : "(User preference)"}
        </div>
      </div>
    </section>
  );
}
