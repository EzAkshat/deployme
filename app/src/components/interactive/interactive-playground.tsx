"use client";

import { useState, useEffect } from "react";
import { CopyButton } from "@/components/ui/copy-button";

interface FrameworkPreset {
  id: string;
  name: string;
  icon: string;
  installCmd: string;
  buildCmd: string;
  outputDir: string;
  demoUrl: string;
  logs: string[];
}

const PRESETS: FrameworkPreset[] = [
  {
    id: "vite",
    name: "Vite + React",
    icon: "VT",
    installCmd: "pnpm install",
    buildCmd: "pnpm run build",
    outputDir: "dist",
    demoUrl: "https://my-vite-app.deployme.in",
    logs: [
      "[deployme] Hook received: push refs/heads/main commit e4b29c",
      "[docker] Creating sandbox container: image node:22-alpine",
      "[docker] Applying isolation limits: memory=2048M, cpus=2, net=none",
      "[build] Running: pnpm install --frozen-lockfile --offline",
      "[build] Packages installed: 184 modules (1.2s)",
      "[build] Running: vite build",
      "[build] vite v5.4.2 building for production...",
      "[build] 42 modules transformed.",
      "[build] dist/index.html                   0.46 kB | gzip: 0.30 kB",
      "[build] dist/assets/index-D8x21a.js       142.12 kB | gzip: 45.80 kB",
      "[build] Built in 640ms",
      "[r2] Uploading 8 static artifacts to Cloudflare R2 bucket...",
      "[deploy] Complete. Site live at https://my-vite-app.deployme.in",
    ],
  },
  {
    id: "nextjs",
    name: "Next.js Static",
    icon: "NX",
    installCmd: "npm ci",
    buildCmd: "npm run build",
    outputDir: "out",
    demoUrl: "https://next-portal.deployme.in",
    logs: [
      "[deployme] Hook received: push refs/heads/main commit 7f1a30",
      "[docker] Creating sandbox container: image node:22-alpine",
      "[docker] Applying isolation limits: memory=2048M, cpus=2, net=none",
      "[build] Running: npm ci --offline --no-audit",
      "[build] added 214 packages in 2.1s",
      "[build] Running: next build (output: export)",
      "[build] Next.js 16.4.6 (Turbopack)",
      "[build] Compiled successfully in 1.4s",
      "[build] Generating static pages (12/12)",
      "[build] Finalizing page optimization...",
      "[r2] Uploading 24 static assets and HTML routes...",
      "[deploy] Complete. Site live at https://next-portal.deployme.in",
    ],
  },
  {
    id: "astro",
    name: "Astro",
    icon: "AS",
    installCmd: "pnpm install",
    buildCmd: "pnpm run build",
    outputDir: "dist",
    demoUrl: "https://astro-blog.deployme.in",
    logs: [
      "[deployme] Hook received: push refs/heads/main commit 9c084f",
      "[docker] Creating sandbox container: image node:22-alpine",
      "[docker] Applying isolation limits: memory=2048M, cpus=2, net=none",
      "[build] Running: pnpm install --offline",
      "[build] Running: astro build",
      "[build] 14:10:02 [build] Building static entrypoints...",
      "[build] 14:10:04 [build] Generating static HTML pages...",
      "[build] 14:10:05 [build] Complete in 2.8s",
      "[r2] Uploading 16 generated pages and CSS bundles...",
      "[deploy] Complete. Site live at https://astro-blog.deployme.in",
    ],
  },
];

export function InteractivePlayground() {
  const [selectedId, setSelectedId] = useState<string>("vite");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState<number>(0);

  const preset = PRESETS.find((p) => p.id === selectedId) ?? PRESETS[0];
  const displayedLogs = isRunning || simulatedLogs.length > 0 ? simulatedLogs : preset.logs;

  const runSimulation = () => {
    setIsRunning(true);
    setSimulatedLogs([]);
    setActiveStep(0);
  };

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < preset.logs.length) {
        setSimulatedLogs(preset.logs.slice(0, currentIndex + 1));
        setActiveStep(Math.min(100, Math.round(((currentIndex + 1) / preset.logs.length) * 100)));
        currentIndex++;
      } else {
        setIsRunning(false);
        clearInterval(interval);
      }
    }, 180);

    return () => clearInterval(interval);
  }, [isRunning, preset]);

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-black/95 shadow-2xl">
      {/* Top Header / Mac Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-4 py-3 gap-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500/80 inline-block" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/80 inline-block" />
          <span className="h-3 w-3 rounded-full bg-green-500/80 inline-block" />
          <span className="ml-2 font-mono text-xs text-zinc-400">
            Interactive Deployment Simulator
          </span>
        </div>

        {/* Framework Selector Tabs */}
        <div className="flex items-center gap-1.5 rounded-lg bg-zinc-800/80 p-1">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                setIsRunning(false);
              }}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-all ${
                selectedId === p.id
                  ? "bg-zinc-700 text-white shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>{p.icon}</span>
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Action Controls Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 px-5 py-2.5 gap-3 text-xs">
        <div className="flex items-center gap-4 text-zinc-400 font-mono">
          <span>
            build: <code className="text-zinc-200">{preset.buildCmd}</code>
          </span>
          <span>
            out: <code className="text-emerald-400">{preset.outputDir}/</code>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <CopyButton
            text={`git push deployme main`}
            label="git push"
            className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
          />
          <button
            type="button"
            onClick={runSimulation}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1 font-semibold text-black transition-all hover:bg-emerald-400 disabled:opacity-50"
          >
            {isRunning ? (
              <>
                <span className="h-2 w-2 rounded-full bg-black animate-ping" />
                <span>Simulating... ({activeStep}%)</span>
              </>
            ) : (
              <>
                <span>▶ Run Simulation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="min-h-[260px] p-5 font-mono text-xs leading-relaxed text-zinc-300 space-y-1.5 select-text overflow-x-auto">
        {displayedLogs.map((log, idx) => {
          const isError = log.includes("Error");
          const isSuccess = log.includes("Complete!") || log.includes("built in");
          const isDocker = log.includes("[docker]") || log.includes("[security]");

          return (
            <div
              key={idx}
              className={`flex items-start gap-2 ${
                isSuccess
                  ? "text-emerald-400 font-semibold"
                  : isError
                    ? "text-red-400"
                    : isDocker
                      ? "text-sky-300"
                      : "text-zinc-300"
              }`}
            >
              <span className="text-zinc-600 select-none">›</span>
              <span>{log}</span>
            </div>
          );
        })}
      </div>

      {/* Live Preview Bar */}
      <div className="border-t border-zinc-800 bg-zinc-900/70 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-zinc-400">Deployed Subdomain:</span>
          <a
            href={preset.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-emerald-400 hover:underline"
          >
            {preset.demoUrl}
          </a>
        </div>
        <CopyButton
          text={preset.demoUrl}
          label="Copy URL"
          className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
        />
      </div>
    </div>
  );
}
