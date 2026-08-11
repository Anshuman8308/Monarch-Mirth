import { CSSProperties, ReactNode } from "react";

export function Card({ children, style, onClick }: {
  children: ReactNode; style?: CSSProperties; onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--card)", border: "1px solid var(--card-border)",
        borderRadius: "0.75rem", boxShadow: "var(--shadow-sm)",
        overflow: "hidden", cursor: onClick ? "pointer" : undefined,
        transition: "box-shadow 0.15s ease, transform 0.15s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function CardSection({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ padding: "1.5rem", ...style }}>{children}</div>;
}
