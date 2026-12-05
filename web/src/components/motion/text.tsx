import { Fragment, type CSSProperties, type ElementType, type ReactNode } from "react";

// Server-rendered versions of the prototype's DOM helpers (UI/app.js), so the
// markup exists before hydration and React never has to fight DOM mutations.
// The matching CSS only hides these pieces under html.motion.

/** Headline words that rise from behind a mask (prototype: splitWords). */
export function SplitHeading({
  as: Tag = "h2",
  className,
  style,
  id,
  children,
}: {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  id?: string;
  children: string;
}) {
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <Tag className={className ? `${className} is-split` : "is-split"} style={style} id={id}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="split-w">
            <span className="split-wi" style={{ "--wi": i } as CSSProperties}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Section index digits that type in (prototype: splitIndexDigits). */
export function Idx({ children }: { children: string }) {
  return (
    <span className="idx" aria-label={children}>
      {Array.from(children).map((ch, ci) => (
        <span key={ci} className="idx-ch" aria-hidden="true" style={{ "--ci": ci } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** Trailing arrow that slides on hover (prototype: initArrowNudges). */
export function Arw({ children = "→" }: { children?: "→" | "›" }) {
  return (
    <span className="arw" aria-hidden="true">
      {children}
    </span>
  );
}

/** Text followed by a hover-nudged arrow, e.g. <WithArrow>Start a Project</WithArrow>. */
export function WithArrow({ children, arrow = "→" }: { children: ReactNode; arrow?: "→" | "›" }) {
  return (
    <>
      {children} <Arw>{arrow}</Arw>
    </>
  );
}
