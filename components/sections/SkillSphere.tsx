"use client";

import { useEffect, useMemo, useRef } from "react";
import type { SkillGroup } from "@/data/skills";

type Point = { x: number; y: number; z: number };

/**
 * Interactive 3D tag sphere. Every skill sits on a Fibonacci sphere; the
 * sphere auto-rotates, can be dragged (with inertia), and is projected to 2D
 * each frame by writing transforms straight to the DOM (no React re-renders).
 * Words in `activeGroup` light up while the rest recede.
 */
export default function SkillSphere({
  groups,
  activeGroup,
}: {
  groups: SkillGroup[];
  activeGroup: string | null;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const activeRef = useRef<string | null>(activeGroup);
  activeRef.current = activeGroup;

  const tags = useMemo(
    () => groups.flatMap((g) => g.items.map((label) => ({ label, group: g.title }))),
    [groups]
  );

  // Evenly distribute points with the golden-angle spiral, then shuffle the
  // order so groups are spread around the sphere rather than banded.
  const points = useMemo<Point[]>(() => {
    const n = tags.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts = Array.from({ length: n }, (_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * golden;
      return { x: Math.cos(phi) * r, y, z: Math.sin(phi) * r };
    });
    // deterministic shuffle (SSR-safe)
    let seed = 7;
    for (let i = pts.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    return pts;
  }, [tags.length]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let radius = wrap.clientWidth * 0.38;
    let ax = -0.25; // rotation about X
    let ay = 0; // rotation about Y
    let vx = 0;
    let vy = reduced ? 0 : 0.0035;
    const idle = reduced ? 0 : 0.0035;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let visible = true;
    let raf = 0;

    const ro = new ResizeObserver(() => {
      radius = wrap.clientWidth * 0.38;
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(wrap);

    function render() {
      const cx = Math.cos(ax), sx = Math.sin(ax);
      const cy = Math.cos(ay), sy = Math.sin(ay);
      const active = activeRef.current;
      for (let i = 0; i < points.length; i++) {
        const el = tagRefs.current[i];
        if (!el) continue;
        const p = points[i];
        // rotate around Y, then X
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 back … 1 front
        const scale = 0.6 + depth * 0.65;
        const inGroup = active === null || tags[i].group === active;
        const alpha = (0.18 + depth * 0.82) * (inGroup ? 1 : 0.18);
        el.style.transform = `translate(-50%, -50%) translate3d(${x1 * radius}px, ${y2 * radius}px, 0) scale(${scale})`;
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(Math.round(depth * 100));
        el.dataset.hot = active !== null && inGroup ? "1" : "0";
      }
    }

    function frame() {
      raf = 0;
      if (!visible) return;
      if (!dragging) {
        // ease velocity back toward the idle spin
        vy += (idle - vy) * 0.02;
        vx += (0 - vx) * 0.04;
      }
      ay += vy;
      ax = Math.max(-1.2, Math.min(1.2, ax + vx));
      render();
      raf = requestAnimationFrame(frame);
    }

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      wrap.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      vy = (e.clientX - lastX) * 0.006;
      vx = (e.clientY - lastY) * 0.004;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);

    render();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
    };
  }, [points, tags]);

  return (
    <div
      ref={wrapRef}
      data-cursor="view"
      aria-label="Rotating sphere of skills — drag to spin"
      role="img"
      className="relative mx-auto aspect-square w-full max-w-[560px] touch-pan-y select-none [perspective:900px]"
    >
      {/* dark backing disc keeps the words legible over the code rain */}
      <div className="pointer-events-none absolute -inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(10,10,10,0.95)_50%,rgba(10,10,10,0.7)_62%,transparent_72%)]" />
      {/* core glow + orbit rings */}
      <div className="pointer-events-none absolute inset-[22%] rounded-full bg-[radial-gradient(circle,rgba(245,244,240,0.08),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 [transform-style:preserve-3d]">
        <span className="sphere-orbit" />
        <span
          className="sphere-orbit"
          style={{ inset: "18%", animationDuration: "28s", animationDirection: "reverse" }}
        />
      </div>

      {tags.map((t, i) => (
        <span
          key={t.label}
          ref={(el) => {
            tagRefs.current[i] = el;
          }}
          className="absolute left-1/2 top-1/2 whitespace-nowrap font-mono text-[11px] text-paper/90 sm:text-sm transition-colors duration-300 data-[hot='1']:font-bold data-[hot='1']:text-accent data-[hot='1']:[text-shadow:0_0_12px_rgba(237,233,225,0.6)] md:text-[15px]"
          style={{ opacity: 0 }}
        >
          {t.label}
        </span>
      ))}

      <span className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.25em] text-paper/30">
        drag to spin
      </span>
    </div>
  );
}
