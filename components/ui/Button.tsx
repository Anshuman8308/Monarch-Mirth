import { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size    = "sm" | "md" | "lg";

const variants: Record<Variant, CSSProperties> = {
  primary:   { background: "var(--primary)", color: "var(--primary-fg)", border: "1px solid var(--primary)" },
  secondary: { background: "var(--card)", color: "var(--foreground)", border: "1px solid var(--card-border)" },
  ghost:     { background: "transparent", color: "var(--muted-fg)", border: "1px solid transparent" },
  danger:    { background: "transparent", color: "#dc2626", border: "1px solid #fca5a5" },
};

const sizes: Record<Size, CSSProperties> = {
  sm: { padding: "0.375rem 0.875rem", fontSize: "0.8125rem", height: "32px" },
  md: { padding: "0.5rem 1.125rem",   fontSize: "0.875rem",  height: "38px" },
  lg: { padding: "0.625rem 1.5rem",   fontSize: "0.9375rem", height: "44px" },
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: ReactNode;
}

export function Button({ variant = "primary", size = "md", loading, children, disabled, style, ...props }: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      disabled={isDisabled}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        gap: "0.5rem", borderRadius: "0.5rem", fontWeight: 500,
        cursor: isDisabled ? "not-allowed" : "pointer",
        opacity: isDisabled ? 0.55 : 1,
        transition: "all 0.15s ease", whiteSpace: "nowrap",
        letterSpacing: "-0.01em",
        ...variants[variant], ...sizes[size], ...style,
      }}
      {...props}
    >
      {loading && (
        <svg className="spinner" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      )}
      {children}
    </button>
  );
}
