"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Boots the hero diagram when it is on screen, pauses its packets when it leaves,
// and shrinks it slightly as the page scrolls (prototype: initHeroSchematic +
// the hero-visual scroll handler in UI/app.js).
export function HeroVisual({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    const animate = document.documentElement.classList.contains("motion");
    if (!animate) {
      host.classList.add("is-booted", "is-settled");
      return;
    }

    let booted = false;
    let settleTimer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !booted) {
            booted = true;
            void host.offsetWidth; // commit the pre-boot state so the transitions run
            host.classList.add("is-booted");
            settleTimer = window.setTimeout(() => host.classList.add("is-settled"), 1800);
          }
          host.classList.toggle("is-paused", !entry.isIntersecting);
        });
      },
      { threshold: 0.3 },
    );
    io.observe(host);

    const onScroll = () => {
      const y = Math.min(window.scrollY / 500, 1);
      host.style.transform = `scale(${(1 - y * 0.04).toFixed(3)})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <figure className="hero-visual has-schematic" id="hero-visual" ref={ref}>
      {children}
    </figure>
  );
}
