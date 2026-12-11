"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminLog } from "../types";
import { Button } from "@/components/ui/button";

interface AdminLogsViewerProps {
  initialLogs: AdminLog[];
}

export function AdminLogsViewer({ initialLogs }: AdminLogsViewerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  // Auto-refresh every 4 seconds
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      startTransition(() => {
        router.refresh();
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [autoRefresh, router]);

  const filteredLogs = initialLogs.filter((log) => {
    if (levelFilter !== "all" && log.level !== levelFilter) return false;
    if (sourceFilter !== "all" && log.source !== sourceFilter) return false;
    if (search.trim()) {
      const term = search.toLowerCase();
      const matchMessage = log.message.toLowerCase().includes(term);
      const matchDetails = log.details && JSON.stringify(log.details).toLowerCase().includes(term);
      if (!matchMessage && !matchDetails) return false;
    }
    return true;
  });

  function getLevelBadge(level: AdminLog["level"]) {
    switch (level) {
      case "error":
        return (
          <span className="inline-flex items-center rounded-md bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive ring-1 ring-destructive/20 ring-inset">
            ERROR
          </span>
        );
      case "warn":
        return (
          <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/20 ring-inset">
            WARN
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center rounded-md bg-blue-500/10 px-2 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20 ring-inset">
            INFO
          </span>
        );
    }
  }

  function getSourceBadge(source: AdminLog["source"]) {
    return (
      <span className="inline-flex items-center rounded-md border border-border bg-surface-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {source}
      </span>
    );
  }

  return (
    <div className="space-y-4">
      {/* Control bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Level Filter */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Filter by log level"
          >
            <option value="all">All Levels</option>
            <option value="info">Info</option>
            <option value="warn">Warn</option>
            <option value="error">Error</option>
          </select>

          {/* Source Filter */}
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Filter by log source"
          >
            <option value="all">All Sources</option>
            <option value="api">API</option>
            <option value="worker">Worker</option>
            <option value="deployment">Deployment</option>
            <option value="audit">Audit</option>
            <option value="system">System</option>
          </select>

          {/* Search Input */}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search logs or payloads…"
            aria-label="Search logs or payloads"
            className="h-9 w-60 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="size-4 rounded-sm border-border text-primary focus:ring-primary"
            />
            Auto-refresh (4s)
          </label>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={() => {
              startTransition(() => {
                router.refresh();
              });
            }}
          >
            {isPending ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
        <div className="border-b border-border bg-surface-secondary/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Showing {filteredLogs.length} recent system log entries
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No system log entries found matching the active filters.
          </div>
        ) : (
          <div className="divide-y divide-border font-mono text-xs">
            {filteredLogs.map((log) => {
              const isExpanded = expandedLogId === log.id;
              const hasDetails = Boolean(log.details && Object.keys(log.details).length > 0);

              return (
                <div key={log.id} className="transition-colors hover:bg-surface-secondary/40">
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 cursor-pointer select-text"
                    onClick={() => {
                      if (hasDetails) {
                        setExpandedLogId(isExpanded ? null : log.id);
                      }
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {getLevelBadge(log.level)}
                      {getSourceBadge(log.source)}
                      <span className="truncate font-sans font-medium text-foreground text-sm">
                        {log.message}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-muted-foreground">
                      <time dateTime={log.timestamp} className="text-xs tabular-nums">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </time>
                      {hasDetails ? (
                        <span className="rounded-sm border border-border bg-surface-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground uppercase font-sans">
                          {isExpanded ? "Hide JSON" : "Details"}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {isExpanded && log.details ? (
                    <div className="mx-4 mb-2 rounded-lg border border-border bg-surface-secondary/50 p-3">
                      <pre className="overflow-x-auto text-[11px] text-muted-foreground">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
