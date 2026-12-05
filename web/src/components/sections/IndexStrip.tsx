"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// Hero index strip "live readout" (prototype: initIndexReadout in UI/app.js).
// Numbers count up, 100% also fills a thin crimson bar, words type in.
// The server renders the final values; screen readers always get them.

export type IndexItem = { label: string; value: string; caption: string };

type Anim = { width: number; text: string; bar: number; typing: boolean };

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

export function IndexStrip({ items }: { items: IndexItem[] }) {
  const stripRef = useRef<HTMLDListElement>(null);
  const valRefs = useRef<(HTMLElement | null)[]>([]);
  const [anims, setAnims] = useState<Anim[] | null>(null);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip || !document.documentElement.classList.contains("motion")) return;

    // Measure each final value so nothing jumps while the digits change.
    const start: Anim[] = items.map((item, i) => {
      const m = item.value.match(/^(\d+)(%?)$/);
      return {
        width: Math.ceil(valRefs.current[i]?.getBoundingClientRect().width ?? 0),
        text: m ? `0${m[2]}` : "",
        bar: 0,
        typing: !m,
      };
    });
    // One-off switch from the server markup to the animated markup after measuring.
    setAnims(start);

    const timers: number[] = [];
    const frames: number[] = [];
    const update = (i: number, patch: Partial<Anim>) =>
      setAnims((prev) => prev && prev.map((a, j) => (j === i ? { ...a, ...patch } : a)));

    const run = (item: IndexItem, i: number, delay: number) => {
      const m = item.value.match(/^(\d+)(%?)$/);
      timers.push(
        window.setTimeout(() => {
          if (m) {
            const target = Number(m[1]);
            const suffix = m[2];
            const dur = target > 10 ? 1100 : 650;
            const t0 = performance.now();
            const tick = (now: number) => {
              const t = Math.min((now - t0) / dur, 1);
              const e = easeOut(t);
              update(i, { text: `${Math.round(target * e)}${suffix}`, bar: e });
              if (t < 1) frames.push(requestAnimationFrame(tick));
            };
            frames.push(requestAnimationFrame(tick));
          } else {
            // Words type in with a caret that blinks a few times, then leaves.
            let n = 0;
            const step = () => {
              update(i, { text: item.value.slice(0, ++n) });
              if (n < item.value.length) timers.push(window.setTimeout(step, 70));
              else timers.push(window.setTimeout(() => update(i, { typing: false }), 1600));
            };
            step();
          }
        }, delay),
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        items.forEach((item, i) => run(item, i, 350 + i * 120));
      },
      { threshold: 0.4 },
    );
    io.observe(strip);

    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
      frames.forEach((f) => cancelAnimationFrame(f));
    };
  }, [items]);

  return (
    <dl className="hero-index-strip" ref={stripRef}>
      {items.map((item, i) => {
        const a = anims?.[i];
        return (
          <div className="index-pill-card" key={item.label}>
            <dt>{item.label}</dt>
            <dd className="index-val" ref={(el) => { valRefs.current[i] = el; }}>
              {a ? (
                <>
                  <span className="vh">{item.value}</span>
                  <span className={a.typing ? "readout is-typing" : "readout"} aria-hidden="true" style={{ minWidth: a.width }}>
                    {a.text}
                  </span>
                  {item.value.endsWith("%") ? (
                    <span className="readout-bar" aria-hidden="true">
                      <i style={{ transform: `scaleX(${a.bar.toFixed(4)})` } as CSSProperties} />
                    </span>
                  ) : null}
                </>
              ) : (
                item.value
              )}
            </dd>
            <dd className="index-lbl">{item.caption}</dd>
          </div>
        );
      })}
    </dl>
  );
}
