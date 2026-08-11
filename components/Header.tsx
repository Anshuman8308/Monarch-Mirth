"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/",            label: "Dashboard" },
  { href: "/briefs/new",  label: "New Brief"  },
  { href: "/history",     label: "History"    },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header style={{
      background: "var(--card)",
      borderBottom: "1px solid var(--card-border)",
      position: "sticky", top: 0, zIndex: 40,
    }}>
      <div style={{
        maxWidth: "1200px", margin: "0 auto", padding: "0 2rem",
        height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Link href="/" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.125rem", color: "var(--foreground)", letterSpacing: "-0.02em" }}>
              Monarch & Mirth
            </span>
            <span style={{ fontSize: "0.65rem", color: "var(--muted-fg)", fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Studio
            </span>
          </div>
        </Link>
        <nav style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
          {navLinks.map(link => {
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} style={{
                padding: "0.375rem 0.875rem", borderRadius: "0.375rem",
                fontSize: "0.8125rem", fontWeight: active ? 600 : 400,
                color: active ? "var(--foreground)" : "var(--muted-fg)",
                background: active ? "var(--muted)" : "transparent",
                textDecoration: "none", transition: "all 0.15s ease",
              }}>
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
