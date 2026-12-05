"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/jobs", label: "Job openings" },
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/inquiries", label: "Enquiries" },
  { href: "/admin/articles", label: "Articles" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin">
      <p className="mono-label">Workspace</p>
      <ul className="admin-nav">
        {ITEMS.map((item) => {
          const active = item.href === "/admin" ? path === "/admin" : path.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link href={item.href} className={active ? "admin-nav-btn active" : "admin-nav-btn"} aria-current={active ? "page" : undefined}>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
