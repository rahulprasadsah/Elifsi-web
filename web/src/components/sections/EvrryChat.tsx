"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Evrry concierge mockup (prototype: initEvrryChat in UI/app.js). Plays the
// conversation message by message, with a typing indicator before each
// concierge reply, then clears and loops. Pauses while off screen. Without
// motion (reduced motion / no JS) the CSS shows the full conversation.

export type ChatMessage = { from: "user" | "ai"; card?: boolean; content: ReactNode };

export function EvrryChat({ messages }: { messages: ChatMessage[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [typing, setTyping] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    const thread = ref.current;
    if (!thread || !document.documentElement.classList.contains("motion")) return;

    let visible = false;
    let timer = 0;
    let i = 0;
    const wait = (fn: () => void, ms: number) => {
      timer = window.setTimeout(() => {
        timer = 0;
        fn();
      }, ms);
    };
    const step = () => {
      if (!visible) return; // resumes from here when back on screen
      if (i >= messages.length) {
        // Hold the finished conversation, then reset and loop.
        wait(() => {
          setClearing(true);
          wait(() => {
            setShown(0);
            setClearing(false);
            i = 0;
            wait(step, 500);
          }, 550);
        }, 4200);
        return;
      }
      const msg = messages[i];
      if (msg.from === "ai") {
        setTyping(true);
        wait(() => {
          setTyping(false);
          setShown(++i);
          wait(step, msg.card ? 1900 : 1300);
        }, msg.card ? 1500 : 1000);
      } else {
        setShown(++i);
        wait(step, 900);
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !timer) step();
      },
      { threshold: 0.3 },
    );
    io.observe(thread);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [messages]);

  return (
    <div className={clearing ? "ev-thread is-clearing" : "ev-thread"} data-ev-chat ref={ref}>
      {messages.map((m, i) => {
        const cls = ["ev-msg", m.from === "ai" ? "is-ai" : "is-user", m.card ? "is-card" : "", i < shown ? "is-shown" : ""]
          .filter(Boolean)
          .join(" ");
        const Tag = m.card ? "div" : "p";
        return (
          <FragmentWithTyping key={i} showTyping={typing && i === shown}>
            <Tag className={cls}>{m.content}</Tag>
          </FragmentWithTyping>
        );
      })}
    </div>
  );
}

function FragmentWithTyping({ showTyping, children }: { showTyping: boolean; children: ReactNode }) {
  return (
    <>
      {showTyping ? (
        <div className="ev-typing" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      ) : null}
      {children}
    </>
  );
}
