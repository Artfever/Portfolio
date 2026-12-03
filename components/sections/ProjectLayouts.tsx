"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import ProjectArt from "./ProjectArt";
import ProjectCard, { ProjectActions, StackChips } from "./ProjectCard";

export type LayoutProps = {
  items: Project[];
  onOpen: (p: Project) => void;
  onDescribe: (p: Project) => void;
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/** Poster-only card used where many cards share the screen (orbit, fan). */
function MiniCard({ project, active = false }: { project: Project; active?: boolean }) {
  return (
    <div
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-xl border bg-[#0d0d0d] transition-colors duration-500 ${
        active ? "border-paper/40" : "border-paper/10 hover:border-paper/30"
      }`}
    >
      <div className="relative flex-[1.4] overflow-hidden">
        <ProjectArt
          variant={project.animation}
          art={project.art}
          className={`transition-[filter] duration-700 ${
            active ? "grayscale-0" : "grayscale group-hover:grayscale-0"
          }`}
        />
      </div>
      <div className="flex flex-1 flex-col justify-center p-3">
        <p className="font-mono text-[9px] uppercase tracking-wider text-paper/45">
          {project.category}
        </p>
        <p className="mt-1 line-clamp-2 text-sm font-bold leading-tight">
          {project.title}
        </p>
      </div>
    </div>
  );
}

/** Text-only details (no poster) — paired with mini cards. */
function DetailsPanel({ project, onOpen, onDescribe }: { project: Project } & Omit<LayoutProps, "items">) {
  return (
    <div key={project.slug} className="layout-pop mx-auto max-w-2xl text-center">
      <p className="font-mono text-[11px] uppercase tracking-wider text-accent/70">
        {project.category}
      </p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{project.title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-paper/60">
        {project.summary}
      </p>
      <StackChips project={project} className="mt-4 justify-center" />
      <ProjectActions
        project={project}
        onOpen={onOpen}
        onDescribe={onDescribe}
        className="mt-6 justify-center"
      />
    </div>
  );
}

/** Prev / next arrows with one dot per project (the active dot stretches). */
function NavButtons({
  onPrev,
  onNext,
  onPick,
  i,
  n,
}: {
  onPrev: () => void;
  onNext: () => void;
  onPick: (idx: number) => void;
  i: number;
  n: number;
}) {
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 text-paper/70 transition-colors duration-300 hover:border-accent hover:text-accent";
  return (
    <div className="mt-8 flex items-center justify-center gap-5">
      <button type="button" onClick={onPrev} data-cursor="link" aria-label="Previous project" className={btn}>
        ←
      </button>
      <div className="flex items-center gap-1.5">
        {Array.from({ length: n }, (_, k) => (
          <button
            key={k}
            type="button"
            onClick={() => onPick(k)}
            data-cursor="link"
            aria-label={`Go to project ${k + 1} of ${n}`}
            aria-current={k === i}
            className={`h-1.5 rounded-full transition-all duration-500 ease-out-expo ${
              k === i ? "w-6 bg-accent" : "w-1.5 bg-paper/25 hover:bg-paper/60"
            }`}
          />
        ))}
      </div>
      <button type="button" onClick={onNext} data-cursor="link" aria-label="Next project" className={btn}>
        →
      </button>
    </div>
  );
}

/** Index state + keyboard arrows + horizontal swipe for carousel layouts. */
function useCycler(n: number, start = 0) {
  const [i, setI] = useState(start);
  const next = () => setI((v) => mod(v + 1, n));
  const prev = () => setI((v) => mod(v - 1, n));
  const startX = useRef<number | null>(null);
  const handlers = {
    tabIndex: 0,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    },
    onPointerDown: (e: React.PointerEvent) => {
      startX.current = e.clientX;
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (startX.current === null) return;
      const dx = e.clientX - startX.current;
      startX.current = null;
      if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    },
  };
  return { i, setI, next, prev, handlers };
}

/**
 * Centre-out arrangement: the most complex project (first in `items`) sits in
 * the middle, the next ones alternate right and left in decreasing order.
 * Returns the re-ordered list and the index of the centre card.
 */
export function centreOut<T>(items: T[]): { ordered: T[]; centre: number } {
  const left: T[] = [];
  const right: T[] = [];
  items.slice(1).forEach((item, k) => (k % 2 === 0 ? right : left).push(item));
  return {
    ordered: [...left.reverse(), ...items.slice(0, 1), ...right],
    centre: left.length,
  };
}


/* ------------------------------------------------------------------ */
/* Loop — endless 3D coverflow; neighbours angled away (default)        */
/* ------------------------------------------------------------------ */

export function CoverflowLayout({ items: ranked, onOpen, onDescribe }: LayoutProps) {
  const { ordered: items, centre } = centreOut(ranked);
  const n = items.length;
  const { i, setI, next, prev, handlers } = useCycler(n, centre);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const prevI = useRef(i); // index at the last committed render
  useEffect(() => {
    prevI.current = i;
  }, [i]);
  const circ = (d: number) => {
    const o = mod(d, n);
    return o > n / 2 ? o - n : o;
  };

  // Only loop while on screen, so visitors arrive at the centre project.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep looping on its own; pause while the visitor is interacting.
  useEffect(() => {
    if (!inView || paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(next, 4000);
    return () => clearInterval(t);
  });

  return (
    <div
      ref={rootRef}
      className="overflow-hidden py-6 outline-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      {...handlers}
    >
      <div className="grid justify-items-center [perspective:1600px]">
        {items.map((p, idx) => {
          // circular offset: the shortest way round, so the ring never ends
          const off = circ(idx - i);
          const abs = Math.abs(off);
          // a card wrapping from one end to the other jumps instead of sliding across
          const wrapped = Math.abs(off - circ(idx - prevI.current)) > 1;
          return (
            <div
              key={p.slug}
              onClickCapture={(e) => {
                if (off !== 0) {
                  e.preventDefault();
                  e.stopPropagation();
                  setI(idx);
                }
              }}
              className={`[grid-area:1/1] w-[min(80vw,460px)] rounded-2xl bg-ink ease-out-expo ${
                wrapped ? "transition-none" : "transition-all duration-700"
              }`}
              style={{
                transform: `translateX(${off * 58}%) translateZ(${-abs * 160}px) rotateY(${
                  off === 0 ? 0 : off > 0 ? -38 : 38
                }deg)`,
                zIndex: 100 - abs,
                opacity: abs > 3 ? 0 : 1 - abs * 0.18,
                filter: off ? "brightness(0.55)" : undefined,
                cursor: off ? "pointer" : undefined,
              }}
            >
              <ProjectCard project={p} onOpen={onOpen} onDescribe={onDescribe} />
            </div>
          );
        })}
      </div>
      <NavButtons onPrev={prev} onNext={next} onPick={setI} i={i} n={n} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Orbit — mini cards on a rotating 3D cylinder                        */
/* ------------------------------------------------------------------ */

export function OrbitLayout({ items: ranked, onOpen, onDescribe }: LayoutProps) {
  const { ordered: items, centre } = centreOut(ranked);
  const n = items.length;
  const { i, setI, next, prev, handlers } = useCycler(n, centre);
  const [w, setW] = useState(240);
  const [paused, setPaused] = useState(false);
  const turns = useRef(0); // continuous rotation so wrap-around spins forward
  const lastI = useRef(centre);

  useEffect(() => {
    const update = () => setW(window.innerWidth < 640 ? 150 : 230);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(next, 3500);
    return () => clearInterval(t);
  });

  // keep rotation continuous across the wrap from last → first
  if (i !== lastI.current) {
    const diff = i - lastI.current;
    if (diff < -n / 2) turns.current += 1;
    if (diff > n / 2) turns.current -= 1;
    lastI.current = i;
  }

  const step = 360 / n;
  const radius = Math.max(w * 0.9, w / 2 / Math.tan(Math.PI / n) + 30);
  const rot = (i + turns.current * n) * step;
  const h = w * 1.3;

  return (
    <div
      className="outline-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      {...handlers}
    >
      <div
        className="relative mx-auto overflow-hidden [perspective:1800px]"
        style={{ height: h + 90 }}
      >
        <div
          className="absolute left-1/2 top-1/2 transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d]"
          style={{
            width: w,
            height: h,
            marginLeft: -w / 2,
            marginTop: -h / 2,
            transform: `translateZ(${-radius}px) rotateY(${-rot}deg)`,
          }}
        >
          {items.map((p, idx) => (
            <div
              key={p.slug}
              className="absolute inset-0 [backface-visibility:hidden]"
              style={{ transform: `rotateY(${idx * step}deg) translateZ(${radius}px)` }}
            >
              <MiniCard project={p} active={idx === i} />
            </div>
          ))}
        </div>
        {/* floor glow */}
        <div className="pointer-events-none absolute inset-x-[15%] bottom-2 h-10 rounded-[100%] bg-[radial-gradient(ellipse,rgba(245,244,240,0.12),transparent_70%)]" />
      </div>
      <NavButtons onPrev={prev} onNext={next} onPick={setI} i={i} n={n} />
      <div className="mt-8">
        <DetailsPanel project={items[i]} onOpen={onOpen} onDescribe={onDescribe} />
      </div>
    </div>
  );
}

