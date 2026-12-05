"use client";

import { useEffect, useRef } from "react";

// Method rail progress pipeline (prototype: initStepRail in UI/app.js).
// A crimson line fills along the steps as you scroll; each step lights up when
// the line reaches its node. Horizontal from 1100px, vertical below.

export type Step = { title: string; text: string };

export function StepRail({ steps }: { steps: Step[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    const fill = fillRef.current;
    if (!rail || !fill) return;
    const cards = Array.from(rail.querySelectorAll<HTMLElement>(".step-card"));
    const wideMq = window.matchMedia("(min-width: 1100px)");
    const animate = document.documentElement.classList.contains("motion");

    const setProgress = (p: number) => {
      const horizontal = wideMq.matches;
      fill.style.transform = horizontal ? `scaleX(${p.toFixed(4)})` : `scaleY(${p.toFixed(4)})`;
      const railRect = rail.getBoundingClientRect();
      const size = horizontal ? railRect.width : railRect.height;
      cards.forEach((card) => {
        // Node sits at the card's leading edge (left in a row, top in a column).
        const r = card.getBoundingClientRect();
        const nodeAt = horizontal ? r.left - railRect.left + 21 : r.top - railRect.top + 27;
        card.classList.toggle("is-lit", p * size >= nodeAt - 1);
      });
    };

    if (!animate) {
      const full = () => setProgress(1);
      full();
      wideMq.addEventListener("change", full);
      return () => wideMq.removeEventListener("change", full);
    }

    const update = () => {
      const r = rail.getBoundingClientRect();
      const vh = window.innerHeight;
      // Wide: fill while the rail travels from 80% to 35% of the viewport height.
      // Narrow: follow a reading line at 60% of the viewport down the column.
      const p = wideMq.matches ? (vh * 0.8 - r.top) / (vh * 0.45) : (vh * 0.6 - r.top) / r.height;
      setProgress(Math.min(Math.max(p, 0), 1));
    };

    let ticking = false;
    let frame = 0;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      frame = requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    wideMq.addEventListener("change", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      wideMq.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className="step-rail has-track" ref={railRef}>
      <div className="step-track" aria-hidden="true">
        <div className="step-track-fill" ref={fillRef} />
      </div>
      {steps.map((s, i) => (
        <div className="step-card" key={s.title}>
          <span>{String(i + 1).padStart(2, "0")}</span>
          <strong>{s.title}</strong>
          <p>{s.text}</p>
        </div>
      ))}
    </div>
  );
}
