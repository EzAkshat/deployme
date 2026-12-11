import type { HTMLAttributes } from "react";

function toneFor(status: string): string {
  const normalized = status.toUpperCase();
  if (
    normalized === "READY" ||
    normalized === "PUBLISHED" ||
    normalized === "SUCCESS" ||
    normalized === "OPERATIONAL"
  ) {
    return "bg-success-bg text-success border-success/30";
  }
  if (normalized === "FAILED" || normalized === "ERROR") {
    return "bg-destructive-bg text-destructive border-destructive/30";
  }
  if (
    normalized === "BUILDING" ||
    normalized === "PROCESSING" ||
    normalized === "DEPLOYING"
  ) {
    return "bg-info-bg text-info border-info/30";
  }
  if (normalized === "QUEUED" || normalized === "PENDING") {
    return "bg-warning-bg text-warning border-warning/30";
  }

  return "bg-surface-secondary text-muted-foreground border-border";
}

export function StatusBadge({
  status,
  className = "",
  ...props
}: { status: string; className?: string } & HTMLAttributes<HTMLSpanElement>) {
  const normalized = status.toUpperCase();
  const isInProgress =
    normalized === "BUILDING" ||
    normalized === "PROCESSING" ||
    normalized === "DEPLOYING";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold font-mono shadow-2xs ${toneFor(status)} ${className}`}
      {...props}
    >
      {isInProgress ? (
        <span className="size-1.5 rounded-full bg-info animate-pulse" />
      ) : normalized === "READY" ||
        normalized === "SUCCESS" ||
        normalized === "OPERATIONAL" ? (
        <span className="size-1.5 rounded-full bg-success" />
      ) : normalized === "FAILED" || normalized === "ERROR" ? (
        <span className="size-1.5 rounded-full bg-destructive" />
      ) : null}
      {status}
    </span>
  );
}
