"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { audienceLinks, mainLinks, mobileLinks, productLinks, serviceLinks } from "@/lib/data/navigation";
import { AUTH_CHANGED_EVENT, fetchAccount, type AccountInfo } from "@/lib/auth-client";
import { AccountMenuDesktop, AccountMenuMobile } from "./AccountMenu";

function Chevron() {
  return (
    <svg viewBox="0 0 12 8" width="10" height="7" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M1 1.5 6 6.5 11 1.5" />
    </svg>
  );
}

type DropdownId = "services" | "audiences" | "products";

export function Header() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<DropdownId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close everything after navigating (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpenDropdown(null);
    setDrawerOpen(false);
  }

  // Signed-in state from the server cookie (GET /api/auth/session), refreshed after sign-in/out.
  useEffect(() => {
    let live = true;
    const load = () => fetchAccount().then((a) => live && setAccount(a));
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      live = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenDropdown(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const dropdown = (id: DropdownId, label: string, content: React.ReactNode) => {
    const open = openDropdown === id;
    return (
      <div className={open ? "nav-item open" : "nav-item"}>
        <button
          type="button"
          className="nav-trigger"
          aria-expanded={open}
          onClick={() => setOpenDropdown(open ? null : id)}
        >
          {label}
          <Chevron />
        </button>
        <div className="nav-dropdown">{content}</div>
      </div>
    );
  };

  return (
    <header className={scrolled ? "apple-nav scrolled" : "apple-nav"}>
      <div className="container nav-row">
        <Link href="/" className="brand" aria-label="Elifsi Technologies Home">
          <Image src="/assets/elifsi-logo.png" alt="Elifsi Technologies" width={1048} height={239} sizes="132px" priority />
        </Link>

        <nav className="nav-desktop" aria-label="Primary" ref={navRef}>
          {dropdown(
            "services",
            "Services",
            <>
              {serviceLinks.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
              <Link className="dropdown-all" href="/services">
                View all services →
              </Link>
            </>,
          )}
          {dropdown(
            "audiences",
            "Who We Build For",
            <>
              {audienceLinks.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
              <Link className="dropdown-all" href="/who-we-build-for">
                Explore all tracks →
              </Link>
            </>,
          )}
          {dropdown(
            "products",
            "Products",
            productLinks.map((p) => (
              <Link key={p.href} className="dropdown-product" href={p.href}>
                <b>{p.name}</b>
                <span>{p.blurb}</span>
              </Link>
            )),
          )}
          {mainLinks.map((l) => (
            <Link key={l.href} className="nav-trigger" href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <div id="account-menu-desktop">
            <AccountMenuDesktop account={account} />
          </div>
          <Link href="/contact" className="pill-btn header-cta">
            Start a Project
          </Link>
          <button
            type="button"
            className="menu-btn"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            onClick={() => setDrawerOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      <nav className={drawerOpen ? "mobile-drawer open" : "mobile-drawer"} id="mobile-drawer" aria-label="Mobile">
        {mobileLinks.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        {/* min-width 0: a long email must shorten with "…", not widen the drawer. */}
        <div id="account-menu-mobile" style={{ minWidth: 0 }}>
          <AccountMenuMobile account={account} />
        </div>
        <div style={{ marginTop: 12 }}>
          <Link className="pill-btn" href="/contact" style={{ width: "100%" }}>
            Start a Project
          </Link>
        </div>
      </nav>
    </header>
  );
}
