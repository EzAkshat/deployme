import type { ReactNode, TextareaHTMLAttributes } from "react";

interface TextAreaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children"> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  danger?: boolean;
}

export function TextAreaField({
  label,
  hint,
  error,
  danger = false,
  className = "",
  id,
  ...props
}: TextAreaFieldProps) {
  const isDanger = danger || Boolean(error);
  const hintOrErrorId = id ? `${id}-desc` : undefined;

  return (
    <label className="block text-sm font-medium text-foreground">
      <span>{label}</span>
      <textarea
        id={id}
        aria-invalid={isDanger ? true : undefined}
        aria-describedby={hintOrErrorId}
        className={`mt-2 w-full rounded-lg border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-subtle-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
          isDanger ? "border-destructive text-destructive" : "border-border"
        } ${className}`}
        {...props}
      />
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
