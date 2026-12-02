"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { profile, skillMap } from "@/lib/content";

// Skills flowing into me and out to the areas I work in, after Magic UI "Animated Beam" (MIT).
// Paths are measured from the real node positions, so they stay attached at any width.

type Path = { d: string; key: string; dur: number; delay: number; out: boolean };

function anchor(el: HTMLElement, box: DOMRect, side: "left" | "right" | "center") {
  const r = el.getBoundingClientRect();
  const x = side === "left" ? r.left : side === "right" ? r.right : r.left + r.width / 2;
  return { x: x - box.left, y: r.top - box.top + r.height / 2 };
}

export default function BeamDiagram() {
  const box = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const nodes = useRef<Record<string, HTMLDivElement | null>>({});
  const [paths, setPaths] = useState<Path[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const h = hub.current;
      if (!h) return;
      setSize({ w: b.width, h: b.height });
      const c = anchor(h, b, "center");
      const curve = (p: { x: number; y: number }, q: { x: number; y: number }) => {
        const dx = (q.x - p.x) / 2;
        return `M ${p.x},${p.y} C ${p.x + dx},${p.y} ${q.x - dx},${q.y} ${q.x},${q.y}`;
      };
      const next: Path[] = [];
      skillMap.inputs.forEach((n, i) => {
        const a = nodes.current[n.id];
        if (a) next.push({ d: curve(anchor(a, b, "right"), c), key: n.id, dur: 2.8 + i * 0.3, delay: i * 0.5, out: false });
      });
      skillMap.outputs.forEach((n, i) => {
        const z = nodes.current[n.id];
        if (z) next.push({ d: curve(c, anchor(z, b, "left")), key: n.id, dur: 2.8 + i * 0.3, delay: 1.4 + i * 0.5, out: true });
      });
      setPaths(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const register = (id: string) => (el: HTMLDivElement | null) => {
    nodes.current[id] = el;
  };

  return (
    <div
      className="beam"
      ref={box}
      role="img"
      aria-label={`Skill map: ${skillMap.inputs.map((n) => n.label).join(", ")} feed into ${profile.name}, who works across ${skillMap.outputs.map((n) => n.label).join(", ")}.`}
    >
      <svg className="beam-svg" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true">
        <defs>
          <linearGradient id="beam-in" x1="0" x2="1">
            <stop offset="0" stopColor="#8b9cff" stopOpacity="0" />
            <stop offset="1" stopColor="#8b9cff" />
          </linearGradient>
          <linearGradient id="beam-out" x1="0" x2="1">
            <stop offset="0" stopColor="#6ee7f9" />
            <stop offset="1" stopColor="#6ee7f9" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="packet-in">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".4" stopColor="#8b9cff" />
            <stop offset="1" stopColor="#8b9cff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="packet-out">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".4" stopColor="#6ee7f9" />
            <stop offset="1" stopColor="#6ee7f9" stopOpacity="0" />
          </radialGradient>
        </defs>
        {paths.map((p) => (
          <g key={p.key}>
            <path id={`bp-${p.key}`} d={p.d} className="beam-base" />
            <path
              d={p.d}
              className="beam-flow"
              stroke="currentColor"
              style={{ color: p.out ? "#6ee7f9" : "#8b9cff", animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}
            />
            <circle r="4.5" fill={`url(#packet-${p.out ? "out" : "in"})`} className="beam-packet">
              <animateMotion dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite">
                <mpath href={`#bp-${p.key}`} />
              </animateMotion>
            </circle>
          </g>
        ))}
      </svg>

      <div className="beam-col beam-in">
        {skillMap.inputs.map((n) => (
          <div key={n.id} className="bnode" ref={register(n.id)}>
            <span className="bglyph" aria-hidden="true">{n.short}</span>
            <span className="btext">
              <span className="blabel">{n.label}</span>
              <span className="bsub">{n.sub}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="bhub" ref={hub}>
        <span className="bhub-ring" aria-hidden="true" />
        <span className="bhub-core">{profile.initials}</span>
        <span className="bhub-label">Backend &amp; AI</span>
      </div>

      <div className="beam-col beam-out">
        {skillMap.outputs.map((n) => (
          <div key={n.id} className="bnode bnode-out" ref={register(n.id)}>
            <span className="bglyph" aria-hidden="true">{n.short}</span>
            <span className="btext">
              <span className="blabel">{n.label}</span>
              <span className="bsub">{n.sub}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
