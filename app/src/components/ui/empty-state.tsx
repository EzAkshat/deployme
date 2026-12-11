import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
}

export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
      {icon ? (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-secondary text-2xl text-muted-foreground border border-border/50">
          {icon}
        </div>
      ) : null}
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground leading-relaxed">{description}</p>
      {children ? <div className="mt-2">{children}</div> : null}
    </section>
  );
}
