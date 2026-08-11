type Status = "PENDING" | "GENERATING" | "COMPLETED" | "FAILED";

const cfg: Record<Status, { label: string; bg: string; color: string }> = {
  PENDING:    { label: "Pending",       bg: "#f4f4f0", color: "#6b6b66" },
  GENERATING: { label: "Generating…",  bg: "#fef9c3", color: "#854d0e" },
  COMPLETED:  { label: "Completed",    bg: "#dcfce7", color: "#15803d" },
  FAILED:     { label: "Failed",       bg: "#fee2e2", color: "#dc2626" },
};

export function StatusBadge({ status }: { status: Status }) {
  const c = cfg[status] ?? cfg.PENDING;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "0.3rem",
      padding: "0.2rem 0.625rem", borderRadius: "9999px",
      fontSize: "0.75rem", fontWeight: 500,
      background: c.bg, color: c.color,
    }}>
      {status === "GENERATING" && (
        <span className="animate-pulse-soft" style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", display: "inline-block" }} />
      )}
      {c.label}
    </span>
  );
}
