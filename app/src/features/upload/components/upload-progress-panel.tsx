"use client";

import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { formatBytes } from "@/lib/format";
import type { UploadProgress } from "../types";

interface UploadProgressPanelProps {
  progress: UploadProgress | null;
  successContent?: ReactNode;
}

export function UploadProgressPanel({
  progress,
  successContent,
}: UploadProgressPanelProps) {
  if (!progress || progress.status === "idle") {
    return null;
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">
          {progress.status === "initializing" && "Initializing upload session…"}
          {progress.status === "uploading" && "Uploading static assets…"}
          {progress.status === "finalizing" && "Publishing website…"}
          {progress.status === "success" && "Deployment ready!"}
          {progress.status === "error" && "Upload failed"}
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {progress.status === "uploading"
            ? `${formatBytes(progress.uploadedBytes)} / ${formatBytes(progress.totalBytes)} (${progress.percentage}%)`
            : progress.percentage > 0
              ? `${progress.percentage}%`
              : null}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-secondary">
        <div
          className={`h-full transition-all duration-300 ${
            progress.status === "error"
              ? "bg-destructive"
              : progress.status === "success"
                ? "bg-success"
                : progress.status === "finalizing"
                  ? "w-full animate-pulse bg-primary"
                  : "bg-primary"
          }`}
          style={{
            width:
              progress.status === "finalizing"
                ? "100%"
                : `${progress.percentage}%`,
          }}
        />
      </div>

      <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
        {progress.message}
      </p>

      {progress.status === "error" && progress.message ? (
        <Alert tone="error">{progress.message}</Alert>
      ) : null}

      {progress.status === "success" ? successContent : null}
    </div>
  );
}
