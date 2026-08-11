import { CSSProperties, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Field({ label, hint, error, required, children }: {
  label: string; hint?: string; error?: string; required?: boolean; children: ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
      <label style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--foreground)", letterSpacing: "-0.01em" }}>
        {label}
        {required && <span style={{ color: "var(--gold)", marginLeft: "0.25rem" }}>*</span>}
      </label>
      {children}
      {hint && !error && <p style={{ fontSize: "0.75rem", color: "var(--muted-fg)", lineHeight: 1.5 }}>{hint}</p>}
      {error && <p style={{ fontSize: "0.75rem", color: "#dc2626" }}>{error}</p>}
    </div>
  );
}

const inputBase: CSSProperties = {
  width: "100%", padding: "0.5rem 0.75rem",
  border: "1px solid var(--card-border)", borderRadius: "0.5rem",
  fontSize: "0.875rem", color: "var(--foreground)", background: "var(--card)",
  outline: "none", transition: "border-color 0.15s ease", lineHeight: 1.5,
};

export function Input({ style, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      style={{ ...inputBase, height: "38px", ...style }}
      onFocus={e => (e.currentTarget.style.borderColor = "var(--foreground)")}
      onBlur={e  => (e.currentTarget.style.borderColor = "var(--card-border)")}
      {...props}
    />
  );
}

export function Textarea({ style, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      style={{ ...inputBase, resize: "vertical", minHeight: "96px", ...style }}
      onFocus={e => (e.currentTarget.style.borderColor = "var(--foreground)")}
      onBlur={e  => (e.currentTarget.style.borderColor = "var(--card-border)")}
      {...props}
    />
  );
}

export function Select({ style, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      style={{
        ...inputBase, height: "38px", cursor: "pointer", appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b6b66' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat", backgroundPosition: "right 0.75rem center", paddingRight: "2.25rem",
        ...style,
      }}
      onFocus={e => (e.currentTarget.style.borderColor = "var(--foreground)")}
      onBlur={e  => (e.currentTarget.style.borderColor = "var(--card-border)")}
      {...props}
    >
      {children}
    </select>
  );
}
