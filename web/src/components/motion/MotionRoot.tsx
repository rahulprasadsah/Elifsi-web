"use client";

import { useEffect } from "react";

// Port of the prototype's motion system step 1 (initMotion) and step 4b
// (initMagneticCtas) from UI/app.js. Starts once and keeps watching <main>, so pages
// reached by in-app navigation are handled too.
// Headline words, index digits and arrows are already split on the server
// (components/motion/text.tsx), so this only adds/removes classes.
//
// Keep these lists in sync with the pre-hide selectors in styles/globals.css.
export const MOTION_SPLIT = ".hero-center h1, .page-title, .display-section, .matrix-title";
export const MOTION_SINGLE =
  ".breadcrumbs, .annotation, .eyebrow, .mono-label, .page-lead, .lead, .cta-group, .hero-ip-note, .hero-meta-bar, .position-statement, .section-top > .link-btn, .belief-row, .callout-rule, .page-photo";
export const MOTION_GROUP =
  ".matrix-cards, .bento-grid, .readings-grid, .notes-list, .ruled-list, .split-cols, .faq-list, .numbered-spec, .hero-index-strip, .two-col-lists, .step-rail, .disc-grid, .ev-steps, .ev-features";

declare global {
  interface Window {
    __elifsiMotion?: boolean;
  }
}

const MOTION_ALL = `${MOTION_SPLIT}, ${MOTION_SINGLE}, ${MOTION_GROUP}`;
const MAGNETIC_MAX = 6; // px of lean, kept small so the button never feels like it's escaping

/**
 * Watches <main> (which persists across navigations) and reveals every motion
 * target as it scrolls into view. New pages and late content (streamed or
 * client-rendered) are picked up by a MutationObserver, because the new page's
 * DOM can arrive after the pathname changes.
 */
function startMotion(main: HTMLElement) {
  const timers = new Set<number>();
  const seen = new WeakSet<Element>();
  const magnetic = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const reveal = (el: HTMLElement, delay: number) => {
    el.style.setProperty("--rv-delay", `${delay}ms`);
    el.classList.add("rv-in");
    const words = el.querySelectorAll(".split-wi").length;
    const t = window.setTimeout(() => {
      timers.delete(t);
      el.classList.replace("rv-in", "rv-done");
      el.style.removeProperty("--rv-delay");
    }, delay + 1000 + words * 55);
    timers.add(t);
  };

  const io = new IntersectionObserver(
    (entries) => {
      // Everything that arrives together staggers in reading order.
      const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      visible.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      visible.forEach((el, order) => {
        io.unobserve(el);
        const base = Math.min(order, 6) * 90;
        if (el.matches(MOTION_GROUP)) {
          Array.from(el.children).forEach((child, i) => reveal(child as HTMLElement, base + Math.min(i, 10) * 80));
        } else {
          reveal(el, base);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0 },
  );

  // Large CTAs lean gently toward the cursor (prototype: initMagneticCtas).
  const onPointerMove = (e: PointerEvent) => {
    const btn = e.currentTarget as HTMLElement;
    const r = btn.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    btn.classList.add("is-following");
    btn.style.setProperty("--mx", `${(dx * MAGNETIC_MAX).toFixed(2)}px`);
    btn.style.setProperty("--my", `${(dy * MAGNETIC_MAX * 0.6).toFixed(2)}px`);
  };
  const onPointerLeave = (e: PointerEvent) => {
    const btn = e.currentTarget as HTMLElement;
    btn.classList.remove("is-following");
    btn.style.setProperty("--mx", "0px");
    btn.style.setProperty("--my", "0px");
  };

  const scan = () => {
    main.querySelectorAll<HTMLElement>(MOTION_ALL).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      io.observe(el);
    });
    if (magnetic) {
      main.querySelectorAll<HTMLElement>(".pill-lg:not(.is-magnetic)").forEach((btn) => {
        btn.classList.add("is-magnetic");
        btn.addEventListener("pointermove", onPointerMove);
        btn.addEventListener("pointerleave", onPointerLeave);
      });
    }
  };

  let frame = 0;
  const mo = new MutationObserver((records) => {
    // Stop watching elements that left the page (e.g. the previous page after a navigation).
    for (const r of records) {
      r.removedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches(MOTION_ALL)) io.unobserve(node);
        node.querySelectorAll(MOTION_ALL).forEach((el) => io.unobserve(el));
      });
    }
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan(); });
  });
  mo.observe(main, { childList: true, subtree: true });
  scan();

  return () => {
    mo.disconnect();
    io.disconnect();
    cancelAnimationFrame(frame);
    timers.forEach((t) => window.clearTimeout(t));
  };
}

export function MotionRoot() {
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion")) return;
    window.__elifsiMotion = true;
    const main = document.querySelector<HTMLElement>("main");
    if (!main) return;
    return startMotion(main);
  }, []);

  return null;
}
