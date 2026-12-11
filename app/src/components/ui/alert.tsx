import type { ReactNode } from "react";
import { AlertCircleIcon, CheckCircleIcon } from "@/components/icons";

type Tone = "error" | "info" | "warning" | "success";

const TONES: Record<Tone, string> = {
  error: "border-destructive/30 bg-destructive-bg text-destructive",
  info: "border-info/30 bg-info-bg text-info",
  warning: "border-warning/30 bg-warning-bg text-warning",
  success: "border-success/30 bg-success-bg text-success",
};

export function Alert({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg border p-3 text-sm ${TONES[tone]}`}
    >
      {tone === "success" ? (
        <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />
      ) : (
        <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
