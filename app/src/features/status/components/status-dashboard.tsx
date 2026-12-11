"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatUtcDateTime } from "@/lib/format";
import { probeSystemStatusAction, type LiveSystemStatus } from "../actions";

function statusTone(ok: boolean, unknown = false) {
  if (unknown) return "Unknown";
  return ok ? "Operational" : "Unavailable";
}

export function StatusDashboard({ initial }: { initial: LiveSystemStatus }) {
  const [status, setStatus] = useState<LiveSystemStatus>(initial);
  const [isPending, startTransition] = useTransition();

  function handleRefresh() {
    startTransition(async () => {
      const latest = await probeSystemStatusAction();
      setStatus(latest);
    });
  }

  const subsystems = [
    {
      name: "Express API Gateway",
      status: status.reachable ? "Operational" : "Unavailable",
      detail:
        status.apiLatencyMs !== null
          ? `Server readiness probe responded in ${status.apiLatencyMs} ms`
          : "API server did not respond to readiness probe",
    },
    {
      name: "PostgreSQL Database",
      status: statusTone(status.database === "connected", status.database === "unknown"),
      detail: "Primary relational store for accounts, teams, projects, and deployment history",
    },
    {
      name: "Redis Event & Queue Store",
      status: statusTone(status.redis === "connected", status.redis === "unknown"),
      detail: "BullMQ job queues, worker presence heartbeats, and live log streaming",
    },
    {
      name: "Deployment Worker",
      status: statusTone(
        status.deploymentWorker.status === "present",
        status.deploymentWorker.status === "unknown",
      ),
      detail:
        status.deploymentWorker.count !== null
          ? `${status.deploymentWorker.count} active worker instance(s) reporting heartbeat`
          : "Isolated container build execution worker",
    },
    {
      name: "Outbox Dispatcher",
      status: statusTone(
        status.outboxWorker.status === "present",
        status.outboxWorker.status === "unknown",
      ),
      detail:
        status.outboxWorker.count !== null
          ? `${status.outboxWorker.count} active dispatcher instance(s) reporting heartbeat`
          : "Transactional outbox publisher for queued builds and delivery routing",
    },
  ];

  const isHealthy = status.overallStatus === "ready";
  const isDegraded = status.overallStatus === "degraded";

  return (
    <div className="space-y-8">
      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-6 ${
          isHealthy
            ? "border-success/30 bg-success-bg"
            : isDegraded
              ? "border-warning/30 bg-warning-bg"
              : "border-destructive/30 bg-destructive-bg"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <span
            className={`size-3 shrink-0 rounded-full ${
              isHealthy ? "bg-success" : isDegraded ? "bg-warning" : "bg-destructive"
            }`}
          />
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {isHealthy
                ? "All Core Services Operational"
                : isDegraded
                  ? "Partial Service Availability"
                  : "Platform Readiness Unavailable"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
              Last checked {formatUtcDateTime(status.checkedAtIso)} UTC
              {status.heartbeatTtlSeconds !== null
                ? ` · Worker heartbeat TTL: ${status.heartbeatTtlSeconds}s`
                : ""}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isPending}
          onClick={handleRefresh}
        >
          {isPending ? "Checking…" : "Refresh status"}
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border bg-surface-secondary/50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Subsystem Readiness Checks
        </div>
        <div className="divide-y divide-border">
          {subsystems.map((item) => (
            <div
              key={item.name}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-foreground">{item.name}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
