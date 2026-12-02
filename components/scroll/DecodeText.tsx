"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}#*+=";

// Text that resolves from random characters into the real words, left to right, the first time it's seen.
// The real text stays in the DOM (invisible while animating) so layout never shifts and screen readers
// always read the actual heading.
export default function DecodeText({ text, duration = 900 }: { text: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const still = useReducedMotion();
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    if (!inView || still) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const resolved = Math.floor(progress * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        out += i < resolved || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setShown(out);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setShown(null);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, still, text, duration]);

  const hidden = !still && !inView;

  return (
    <span ref={ref} className="decode">
      <span className="decode-real" style={{ visibility: shown !== null || hidden ? "hidden" : "visible" }}>
        {text}
      </span>
      {shown !== null && (
        <span className="decode-anim" aria-hidden="true">
          {shown}
        </span>
      )}
    </span>
  );
}
