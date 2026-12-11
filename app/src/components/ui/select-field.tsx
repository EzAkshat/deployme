import type { ReactNode, SelectHTMLAttributes } from "react";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  danger?: boolean;
}

export function SelectField({
  label,
  hint,
  error,
  danger = false,
  className = "",
  id,
  children,
  ...props
}: SelectFieldProps) {
  const isDanger = danger || Boolean(error);
  const hintOrErrorId = id ? `${id}-desc` : undefined;

  return (
    <label className="block text-sm font-medium text-foreground">
      <span>{label}</span>
      <select
        id={id}
        aria-invalid={isDanger ? true : undefined}
        aria-describedby={hintOrErrorId}
        className={`mt-2 w-full rounded-lg border bg-surface px-4 py-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
          isDanger ? "border-destructive text-destructive" : "border-border"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <span id={hintOrErrorId} className="mt-1.5 flex items-center gap-1 text-xs text-destructive" role="alert">
          <span aria-hidden="true">⚠</span>
          <span>{error}</span>
        </span>
      ) : hint ? (
        <span id={hintOrErrorId} className="mt-1.5 block text-xs text-muted-foreground">
          {hint}
        </span>
      ) : null}
    </label>
  );
}
