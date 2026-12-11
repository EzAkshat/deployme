export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "destructive";

export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-foreground text-background hover:opacity-90 shadow-xs active:scale-[0.98] transition-all",
  secondary:
    "border border-border bg-surface text-foreground hover:bg-surface-hover hover:border-border-strong shadow-xs active:scale-[0.98] transition-all",
  ghost:
    "text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-all",
  danger:
    "border border-destructive/30 bg-destructive-bg/50 text-destructive hover:bg-destructive-bg shadow-xs active:scale-[0.98] transition-all",
  destructive:
    "bg-destructive text-destructive-foreground hover:opacity-90 shadow-xs active:scale-[0.98] transition-all",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-xs rounded-md",
  md: "min-h-11 px-4 py-2.5 text-sm rounded-lg",
  lg: "min-h-12 px-6 py-3 text-base rounded-xl",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return `inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`.trim();
}
