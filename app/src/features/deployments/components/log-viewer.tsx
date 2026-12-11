"use client";

import { useState, type Ref, type UIEventHandler } from "react";
import { AlertCircleIcon } from "@/components/icons";
import { formatIndiaTime, formatProjectLogs } from "../format";
import type { ActivityLogs } from "../types";

interface LogViewerProps {
  ref: Ref<HTMLDivElement>;
  deployments: ActivityLogs[];
  onScroll: UIEventHandler<HTMLDivElement>;
}

function filterLogText(
  text: string,
  query: string,
  onlyErrors: boolean,
): string {
  if (!query && !onlyErrors) return text;
  const lines = text.split("\n");
  const filtered = lines.filter((line) => {
    const lower = line.toLowerCase();
    if (
      onlyErrors &&
      !lower.includes("error") &&
      !lower.includes("err") &&
      !lower.includes("fail") &&
      !lower.includes("fatal") &&
      !lower.includes("warn")
    ) {
      return false;
    }
    if (query && !lower.includes(query.toLowerCase())) {
      return false;
    }
    return true;
  });
  return filtered.length > 0
    ? filtered.join("\n")
    : "No matching log lines found for filter.";
}

export function LogViewer({ ref, deployments, onScroll }: LogViewerProps) {
  const [search, setSearch] = useState("");
  const [errorsOnly, setErrorsOnly] = useState(false);
  const hasTruncated = deployments.some((d) => d.logTruncated);

  const query = search.trim();
  const isFiltered = query.length > 0 || errorsOnly;

  return (
    <div
      ref={ref}
      role="region"
      tabIndex={0}
      aria-label="Project build logs"
      onScroll={onScroll}
      className="relative max-h-[65vh] overflow-auto rounded-xl bg-log p-4 text-log-foreground"
    >
      <div className="sticky top-0 z-10 mb-4 space-y-2">
        {hasTruncated ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-bg px-3 py-2 text-xs text-warning shadow-md backdrop-blur-md">
            <span className="flex items-center gap-2 font-medium">
              <AlertCircleIcon className="size-4 shrink-0" />
              <span>
                Build logs exceeded the 256 KiB limit and were truncated. Earlier
                output was not stored.
              </span>
            </span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-log/95 p-2 text-xs shadow-xs backdrop-blur-md">
          <div className="flex flex-1 items-center gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs…"
              className="h-7 w-full max-w-xs rounded border border-border bg-surface-secondary/70 px-2.5 font-mono text-xs text-foreground placeholder:text-log-muted focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setErrorsOnly(!errorsOnly)}
              className={`cursor-pointer rounded border px-2.5 py-1 text-xs font-mono font-medium transition-colors ${
                errorsOnly
                  ? "border-destructive/60 bg-destructive/20 text-destructive"
                  : "border-border bg-surface-secondary/50 text-log-muted hover:text-foreground"
              }`}
            >
              {errorsOnly ? "Errors only (active)" : "Filter errors"}
            </button>
            {isFiltered ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setErrorsOnly(false);
                }}
                className="cursor-pointer text-xs text-log-muted hover:text-foreground underline font-mono"
              >
                Clear filter
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {deployments.length === 0 ? <p>No logs on this page.</p> : null}

      {[...deployments].reverse().map((row) => {
        const rawText = row.logText || "No build output recorded yet.";
        const displayText = isFiltered
          ? filterLogText(rawText, query, errorsOnly)
          : rawText;

        return (
          <section key={row.id} className="mb-6 last:mb-0">
            <h3 className="mb-3 font-mono text-sm font-semibold whitespace-pre-wrap text-log-accent [overflow-wrap:anywhere]">
              ── [{formatIndiaTime(row.createdAt)}] Deployment ·{" "}
              {row.source === "UPLOAD" || !row.commitSha
                ? "Manual upload"
                : `commit ${row.commitSha.slice(0, 7)}`}{" "}
              ──
            </h3>

            <p className="mb-2 text-xs text-log-muted [overflow-wrap:anywhere]">
              {row.status} · Deployment {row.id}
              {row.logUpdatedAt
                ? ` · Logs updated ${formatIndiaTime(row.logUpdatedAt)}`
                : null}
            </p>

            <pre className="font-mono text-xs/6 whitespace-pre-wrap [overflow-wrap:anywhere]">
              {formatProjectLogs(displayText)}
            </pre>

            {row.failureReason ? (
              <p className="mt-2 text-sm text-log-danger">{row.failureReason}</p>
            ) : null}

            {row.logTruncated ? (
              <p className="mt-2 text-sm text-log-warning">
                Output was truncated at the backend’s 256 KiB limit. Additional
                output was not stored.
              </p>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}