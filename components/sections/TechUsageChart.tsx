"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { categories, projects } from "@/data/projects";

/** Labels that name the same thing in different project stacks. */
const ALIASES: Record<string, string> = {
  "A* / Dijkstra": "Dijkstra / A*",
};

const TOP_N = 10;

type Row = { tech: string; count: number; used: string[] };

/**
 * "Most-used technologies" — a single-series ranked bar chart computed from
 * the real project data (how many portfolio projects list each technology).
 * One hue, thin bars with 4px rounded data-ends, recessive grid, and a
 * per-row hover tooltip naming the projects behind each bar.
 */
export default function TechUsageChart() {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const { rows, distinct } = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const p of projects) {
      for (const raw of p.stack) {
        const tech = ALIASES[raw] ?? raw;
        const list = map.get(tech) ?? [];
        if (!list.includes(p.title)) list.push(p.title);
        map.set(tech, list);
      }
    }
    const all: Row[] = Array.from(map, ([tech, used]) => ({
      tech,
      count: used.length,
      used,
    })).sort((a, b) => b.count - a.count || a.tech.localeCompare(b.tech));
    return { rows: all.slice(0, TOP_N), distinct: all.length };
  }, []);

  const max = Math.max(...rows.map((r) => r.count));
  const axisMax = Math.ceil(max / 2) * 2;
  const ticks = Array.from({ length: axisMax / 2 + 1 }, (_, i) => i * 2);

  const domainCounts = categories.map(
    (c) => projects.filter((p) => p.category === c).length
  );
  const stats = [
    { value: projects.length, label: "Projects in this portfolio", visual: <DotMatrix n={projects.length} /> },
    { value: distinct, label: "Distinct technologies across them", visual: <TickRing n={distinct} /> },
    { value: categories.length, label: "Domains — AI, web, systems, games", visual: <DomainDonut counts={domainCounts} /> },
  ];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      // each tween needs its own ScrollTrigger config object
      const trigger = () => ({ trigger: el, start: "top 80%", once: true });
      // count-up numbers
      gsap.utils.toArray<HTMLElement>(".tu-count").forEach((node) => {
        const end = Number(node.dataset.value);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: trigger(),
          onUpdate: () => {
            node.textContent = String(Math.round(obj.v));
          },
        });
      });
      // tiles: CSS reveal (arm now, play on enter) — see .tu-armed in globals.css
      el.classList.add("tu-armed");
      ScrollTrigger.create({
        ...trigger(),
        onEnter: () => el.classList.add("tu-in"),
      });
      gsap.from(".tu-donut-seg", { strokeDasharray: "0 999", duration: 1.4, stagger: 0.15, ease: "power3.out", scrollTrigger: trigger() });
      gsap.from(".tu-row", { x: -24, opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out", scrollTrigger: trigger() });
      gsap.from(".tu-bar", {
        scaleX: 0,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
      gsap.from(".tu-val", {
        opacity: 0,
        duration: 0.4,
        stagger: 0.06,
        delay: 0.6,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
    }, el);
    return () => {
      ctx.revert();
      el.classList.remove("tu-armed", "tu-in");
    };
  }, []);

  return (
    <div ref={ref} className="mt-20 grid gap-6 lg:grid-cols-[1fr_2fr] md:mt-28">
      {/* stat tiles */}
      <div className="grid grid-cols-3 gap-4 lg:grid-cols-1">
        {stats.map((s, k) => (
          <div
            key={s.label}
            style={{ "--k": k } as React.CSSProperties}
            className="tu-tile group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-paper/10 bg-ink/60 p-5 backdrop-blur-md hover:border-paper/25"
          >
            <div className="relative z-10 min-w-0">
              <span
                className="tu-count block text-4xl font-bold tabular-nums tracking-tight md:text-5xl"
                data-value={s.value}
              >
                {s.value}
              </span>
              <span className="mt-2 block text-xs leading-snug text-paper/55 md:text-sm">
                {s.label}
              </span>
            </div>
            <div className="hidden shrink-0 sm:block" aria-hidden="true">
              {s.visual}
            </div>
          </div>
        ))}
      </div>

      {/* chart */}
      <figure className="rounded-2xl border border-paper/10 bg-ink/60 p-5 backdrop-blur-md md:p-8">
        <figcaption className="mb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Most-used technologies
          </p>
        </figcaption>

        <div className="relative">
          {/* gridlines (recessive) */}
          <div className="pointer-events-none absolute inset-y-0 left-[7.5rem] right-10 md:left-[9.5rem]">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute inset-y-0 w-px bg-paper/[0.07]"
                style={{ left: `${(t / axisMax) * 100}%` }}
              />
            ))}
          </div>

          <ul className="relative space-y-1">
            {rows.map((r, i) => {
              const on = hover === i;
              return (
                <li
                  key={r.tech}
                  tabIndex={0}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  aria-label={`${r.tech}: ${r.count} project${r.count > 1 ? "s" : ""} — ${r.used.join(", ")}`}
                  className="tu-row relative flex items-center rounded-md py-1.5 outline-none"
                >
                  <span
                    className={`w-[7.5rem] shrink-0 truncate pr-3 text-right font-mono text-xs transition-colors md:w-[9.5rem] md:text-[13px] ${
                      on ? "text-paper" : "text-paper/65"
                    }`}
                  >
                    {r.tech}
                  </span>
                  <span className="relative mr-10 h-[10px] flex-1">
                    <span
                      className={`tu-bar bar-shine absolute inset-y-0 left-0 origin-left overflow-hidden rounded-r-[4px] transition-colors duration-300 ${
                        on ? "bg-accent" : hover === null ? "bg-paper/55" : "bg-paper/25"
                      }`}
                      style={
                        {
                          width: `${(r.count / axisMax) * 100}%`,
                          "--shine-delay": `${i * 0.35}s`,
                        } as React.CSSProperties
                      }
                    />
                    <span
                      className="tu-val absolute top-1/2 -translate-y-1/2 pl-2 font-mono text-xs text-paper/70"
                      style={{ left: `${(r.count / axisMax) * 100}%` }}
                    >
                      {r.count}
                    </span>
                  </span>

                  {on && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full z-20 mb-1 max-w-[18rem] rounded-lg border border-paper/15 bg-ink/95 px-3 py-2 text-xs leading-relaxed text-paper/80 shadow-xl"
                      style={{ left: "clamp(0px, 7.5rem, calc(100% - 18rem))" }}
                    >
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-paper">
                        {r.tech} · {r.count} project{r.count > 1 ? "s" : ""}
                      </span>
                      {r.used.join(" · ")}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {/* x-axis ticks */}
          <div className="relative ml-[7.5rem] mr-10 mt-3 h-4 md:ml-[9.5rem]">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute -translate-x-1/2 font-mono text-[10px] text-paper/35"
                style={{ left: `${(t / axisMax) * 100}%` }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </figure>
    </div>
  );
}

/* ---- Tile visuals (decorative, aria-hidden) ---- */

/** One dot per project; a light wave runs across them. */
function DotMatrix({ n }: { n: number }) {
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {Array.from({ length: n }, (_, i) => (
        <span
          key={i}
          className="dot-wave block h-2.5 w-2.5 rounded-[3px] bg-paper/25"
          style={{ animationDelay: `${(i % 7) * 0.12 + Math.floor(i / 7) * 0.25}s` }}
        />
      ))}
    </div>
  );
}

/** One tick per technology around a slowly turning ring with a sweeping glow. */
function TickRing({ n }: { n: number }) {
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" className="tick-spin">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        // rounded so server and browser render identical attributes
        const r2 = (v: number) => Math.round(v * 100) / 100;
        const x1 = r2(38 + Math.cos(a) * 26);
        const y1 = r2(38 + Math.sin(a) * 26);
        const x2 = r2(38 + Math.cos(a) * 34);
        const y2 = r2(38 + Math.sin(a) * 34);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            strokeWidth="1.6"
            strokeLinecap="round"
            className="tick-glow stroke-paper"
            style={{ animationDelay: `${(i / n) * 2.4}s` }}
          />
        );
      })}
      <circle cx="38" cy="38" r="3" className="fill-paper/60" />
    </svg>
  );
}

/** Projects per domain as a segmented ring (one hue, surface gaps between). */
function DomainDonut({ counts }: { counts: number[] }) {
  const total = counts.reduce((a, b) => a + b, 0);
  const r = 28;
  const c = 2 * Math.PI * r;
  const gap = 4;
  let offset = 0;
  const shades = ["stroke-paper/90", "stroke-paper/65", "stroke-paper/45", "stroke-paper/30"];
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
      <circle cx="38" cy="38" r={r} fill="none" strokeWidth="8" className="stroke-paper/5" />
      {counts.map((n, i) => {
        const len = (n / total) * c - gap;
        const el = (
          <circle
            key={i}
            cx="38"
            cy="38"
            r={r}
            fill="none"
            strokeWidth="8"
            strokeLinecap="butt"
            className={`tu-donut-seg ${shades[i % shades.length]}`}
            strokeDasharray={`${len} ${c}`}
            strokeDashoffset={-offset}
          />
        );
        offset += len + gap;
        return el;
      })}
    </svg>
  );
}
