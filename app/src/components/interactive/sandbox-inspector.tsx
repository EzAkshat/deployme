"use client";

import { useState } from "react";
import { CopyButton } from "@/components/ui/copy-button";

interface SandboxSpec {
  title: string;
  badge: string;
  summary: string;
  configJson: string;
  checks: { label: string; passed: boolean; note: string }[];
}

const SPECS: Record<string, SandboxSpec> = {
  capabilities: {
    title: "Privilege Dropping & Capabilities",
    badge: "Non-Root Jail",
    summary:
      "Containers run under UID 1000:1000 with Linux capabilities completely stripped. No suid binaries, no device creation, and no-new-privileges flag enforced.",
    configJson: JSON.stringify(
      {
        User: "1000:1000",
        CapDrop: ["ALL"],
        SecurityOpt: ["no-new-privileges"],
        ReadonlyRootfs: true,
      },
      null,
      2
    ),
    checks: [
      { label: "CapDrop: ['ALL']", passed: true, note: "Strips SYS_ADMIN, NET_ADMIN, and raw sockets" },
      { label: "SecurityOpt: no-new-privileges", passed: true, note: "Prevents SUID privilege escalation" },
      { label: "ReadonlyRootfs: true", passed: true, note: "Host system files are immutable" },
      { label: "Tmpfs: /workspace, /tmp", passed: true, note: "rw,nosuid,nodev mounted in RAM" },
    ],
  },
  network: {
    title: "Network Air-Gap Isolation",
    badge: "0 Bytes Egress",
    summary:
      "Unlike shared cloud runners that allow arbitrary internet egress, DeployMe shuts down container network interfaces entirely. Dependencies are fetched on the host via lockfile tarball extraction.",
    configJson: JSON.stringify(
      {
        NetworkDisabled: true,
        NetworkMode: "none",
        COREPACK_ENABLE_NETWORK: "0",
        InstallMode: "--offline --frozen-lockfile",
      },
      null,
      2
    ),
    checks: [
      { label: "NetworkMode: 'none'", passed: true, note: "No virtual eth interfaces attached" },
      { label: "NetworkDisabled: true", passed: true, note: "Zero outbound TCP/UDP sockets allowed" },
      { label: "SSRF Resistance", passed: true, note: "Cannot reach 169.254.169.254 or internal VPCs" },
      { label: "Offline Tarball Mounts", passed: true, note: "Dependencies passed read-only from host" },
    ],
  },
  resources: {
    title: "cgroup Resource Ceilings",
    badge: "Anti-Noisy-Neighbor",
    summary:
      "Hardware limits prevent rogue scripts, fork bombs, or memory leaks from impacting the host machine or other deployments.",
    configJson: JSON.stringify(
      {
        Memory: 2147483648, // 2GB
        MemorySwap: 2147483648,
        NanoCpus: 2000000000, // 2 vCPU
        PidsLimit: 512,
        TimeoutMs: 600000, // 10 minutes
      },
      null,
      2
    ),
    checks: [
      { label: "Memory Limit: 2GB", passed: true, note: "OOM killer terminates runaway loops" },
      { label: "CPU Ceiling: 2 vCPU", passed: true, note: "Guarantees deterministic build latency" },
      { label: "PIDs Limit: 512", passed: true, note: "Protects against fork bombs" },
      { label: "Hard Timeout: 600s", passed: true, note: "Kills hung builds cleanly" },
    ],
  },
};

export function SandboxInspector() {
  const [activeTab, setActiveTab] = useState<"capabilities" | "network" | "resources">("capabilities");
  const spec = SPECS[activeTab];

  return (
    <section className="mt-16 rounded-2xl border border-border bg-surface p-6 sm:p-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/70 pb-6">
        <div>
          <p className="font-mono text-xs tracking-widest text-primary uppercase">
            Interactive Architecture Deep Dive
          </p>
          <h2 className="mt-1 text-2xl font-bold text-foreground">
            Docker Build Sandbox Inspector
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Explore the exact Linux security primitives and cgroups applied to every build.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-surface-secondary p-1">
          <button
            type="button"
            onClick={() => setActiveTab("capabilities")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "capabilities"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Privileges
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("network")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "network"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Air-Gap Network
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("resources")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              activeTab === "resources"
                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Resource Limits
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2 items-start">
        {/* Left Side: Summary & Checks */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                {spec.badge}
              </span>
              <h3 className="text-lg font-bold text-foreground">{spec.title}</h3>
            </div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              {spec.summary}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider">
              Enforced Security Controls
            </h4>
            <div className="space-y-2">
              {spec.checks.map((chk) => (
                <div
                  key={chk.label}
                  className="flex items-start gap-3 rounded-lg border border-border/60 bg-surface-secondary/40 p-3 text-xs"
                >
                  <span className="text-emerald-400 font-bold">✓</span>
                  <div>
                    <span className="font-mono font-medium text-foreground">
                      {chk.label}
                    </span>
                    <p className="mt-0.5 text-muted-foreground">{chk.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Config JSON Preview */}
        <div className="overflow-hidden rounded-xl border border-border bg-black/95 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/80 px-4 py-2.5">
            <span className="text-zinc-400">dockerode.createContainer() spec</span>
            <CopyButton
              text={spec.configJson}
              label="Copy JSON"
              className="border-zinc-700 bg-zinc-800 text-zinc-300"
            />
          </div>
          <pre className="p-4 text-emerald-400/90 leading-relaxed overflow-x-auto">
            {spec.configJson}
          </pre>
        </div>
      </div>
    </section>
  );
}
