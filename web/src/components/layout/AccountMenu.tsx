"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOutEverywhere, type AccountInfo } from "@/lib/auth-client";

// Account menu (prototype: app.js renderAccountMenus), same markup and CSS.
// `account` comes from GET /api/auth/session (the server cookie), fetched by
// the Header, so marketing pages stay static. Until it's known, and when
// signed out, this shows the "Sign In" link.
//
// The Admin link is only a convenience: /admin is guarded by requireAdmin()
// on the server and by the security rules.

export function AccountMenuDesktop({ account }: { account: AccountInfo | null }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!account) {
    return (
      <Link className="account-signin-link" href="/sign-in">
        Sign In
      </Link>
    );
  }

  return (
    <div className={open ? "account-menu open" : "account-menu"} ref={ref}>
      <button
        type="button"
        className="account-badge-btn"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="account-avatar">{account.email[0] ?? "?"}</span>
        <span>{account.admin ? "Admin" : "Account"}</span>
      </button>
      <div className="account-dropdown">
        <div className="account-email-row">{account.email}</div>
        <Link href="/careers/apply" onClick={() => setOpen(false)}>
          Careers Application
        </Link>
        {account.admin ? (
          <Link href="/admin" onClick={() => setOpen(false)}>
            Admin Console
          </Link>
        ) : null}
        <button type="button" onClick={() => void signOutEverywhere()}>
          Sign out
        </button>
      </div>
    </div>
  );
}

export function AccountMenuMobile({ account }: { account: AccountInfo | null }) {
  if (!account) return <Link href="/sign-in">Sign In</Link>;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 4px",
        borderBottom: "1px solid var(--border)",
        gap: 10,
      }}
    >
      <span
        className="mono-label"
        style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
      >
        {account.email}
      </span>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
        {account.admin ? (
          <Link href="/admin" style={{ border: 0, padding: 0, fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>
            Admin
          </Link>
        ) : null}
        <button type="button" className="btn-outline" onClick={() => void signOutEverywhere()}>
          Sign out
        </button>
      </div>
    </div>
  );
}
