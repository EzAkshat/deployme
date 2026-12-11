import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={`rounded-2xl border border-border bg-surface p-6 shadow-xs ${className}`}
      {...props}
    />
  );
}