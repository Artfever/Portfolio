"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { categories, projects, type Project } from "@/data/projects";
import Reveal from "@/components/Reveal";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import DescriptionModal from "./DescriptionModal";
import {
  CoverflowLayout,
  OrbitLayout,
  type LayoutProps,
} from "./ProjectLayouts";

const ALL = "all";
const LAYOUT_KEY = "portfolio:projects-layout";

/** Ways to display the cards. Loop (an endless coverflow) is the default. */
const LAYOUTS: {
  id: string;
  label: string;
  icon: string; // SVG path data on a 16×16 grid
  Component?: (p: LayoutProps) => JSX.Element;
}[] = [
  { id: "coverflow", label: "Loop", icon: "M5 3h6v10H5zM1 5l3 1v4l-3 1zM15 5l-3 1v4l3 1z", Component: CoverflowLayout },
  { id: "orbit", label: "Orbit", icon: "M8 3a7 3 0 1 0 0.01 0zM6 6h4v5H6z", Component: OrbitLayout },
  { id: "grid", label: "Grid", icon: "M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z" },
];
const DEFAULT_LAYOUT = "coverflow";

/**
 * Bento layout: the first `f` visible cards are "featured" (half width on
 * large screens), the rest are thirds. `f` is the smallest even number that
 * makes the remaining cards fill complete rows of three, so the grid never
 * leaves a ragged gap whatever the filter.
 */
function featuredCount(n: number) {
  if (n <= 1) return n;
  for (let f = 0; f <= n; f += 2) if ((n - f) % 3 === 0) return f;
  return n;
}

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [descProject, setDescProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState<string>(ALL);
  const [layout, setLayout] = useState<string>(DEFAULT_LAYOUT);
  const contentRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  const stages = useMemo(
    () =>
      categories.map((c) => ({
        key: c as string,
        label: c,
        items: projects.filter((p) => p.category === c),
      })).filter((s) => s.items.length > 0),
    []
  );
  const maxCount = Math.max(...stages.map((s) => s.items.length));

  const visible = useMemo(
    () => projects.filter((p) => filter === ALL || p.category === filter),
    [filter]
  );
  const f = featuredCount(visible.length);
  const oddForMd = visible.length % 2 === 1;

  const changeFilter = (next: string) => {
    if (next === filter) return;
    if (layout === "grid" && gridRef.current) {
      gsap.registerPlugin(Flip);
      flipState.current = Flip.getState(gridRef.current.children);
    }
    setFilter(next);
  };

  // Animate the grid from its previous layout once React has re-rendered.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    Flip.from(state, {
      duration: 0.7,
      ease: "power3.inOut",
      absolute: true,
      nested: true,
      prune: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, scale: 0.92, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.04 }
        ),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [filter]);

  // Restore the visitor's preferred layout.
  useEffect(() => {
    const saved = window.localStorage.getItem(LAYOUT_KEY);
    if (saved && LAYOUTS.some((l) => l.id === saved)) setLayout(saved);
  }, []);

  const changeLayout = (id: string) => {
    if (id === layout) return;
    setLayout(id);
    window.localStorage.setItem(LAYOUT_KEY, id);
  };

  // Fade the new layout in, then let ScrollTrigger re-measure the page.
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" });
    }
    const t = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(t);
  }, [layout]);

  // Draw the journey graph when it scrolls into view.
  useLayoutEffect(() => {
    const el = graphRef.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
      tl.from(".jg-line", { scaleX: 0, duration: 1.1, ease: "power3.inOut" })
        .from(".jg-node", { scale: 0, duration: 0.4, stagger: 0.08, ease: "back.out(2)" }, "-=0.7")
        .from(".jg-seg", { scaleY: 0, duration: 0.35, stagger: 0.03, ease: "power2.out" }, "-=0.5");
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="projects" className="section section-pad relative">
      <div className="container-wide">
        <Reveal className="mb-10 md:mb-14">
          <p className="eyebrow">Selected Work</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight md:text-7xl">
            Projects
          </h2>
        </Reveal>

        {/* ---- Domain graph: one segment per project, per domain ---- */}
        <div
          ref={graphRef}
          className="relative mb-12 rounded-2xl border border-paper/10 bg-paper/[0.02] px-4 pb-5 pt-6 md:mb-16 md:px-8"
        >
          <div className="mb-5 flex items-center gap-4">
            <button
              type="button"
              onClick={() => changeFilter(ALL)}
              data-cursor="link"
              aria-pressed={filter === ALL}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors duration-300 ${
                filter === ALL
                  ? "border-accent bg-accent text-ink"
                  : "border-paper/20 text-paper/60 hover:border-accent hover:text-accent"
              }`}
            >
              All · {projects.length}
            </button>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
              Focus areas · projects per domain
            </p>
          </div>

          <div className="relative">
            {/* axis */}
            <span className="jg-line absolute inset-x-[6%] bottom-[34px] h-px origin-left bg-gradient-to-r from-paper/10 via-paper/30 to-paper/10" />

            <div className="relative flex items-end justify-between">
              {stages.map((s) => {
                const active = filter === s.key;
                const dimmed = filter !== ALL && !active;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => changeFilter(active ? ALL : s.key)}
                    data-cursor="link"
                    aria-pressed={active}
                    aria-label={`${s.key}: ${s.items.length} project${s.items.length > 1 ? "s" : ""}`}
                    className={`group/stage flex flex-1 flex-col items-center transition-opacity duration-500 ${
                      dimmed ? "opacity-35 hover:opacity-80" : "opacity-100"
                    }`}
                  >
                    {/* stacked segments — one per project */}
                    <span
                      className="flex flex-col-reverse items-center gap-[2px]"
                      style={{ height: maxCount * 12 }}
                    >
                      {s.items.map((p) => (
                        <span
                          key={p.slug}
                          title={p.title}
                          className={`jg-seg block h-[10px] w-5 origin-bottom rounded-[3px] transition-colors duration-300 md:w-8 ${
                            active
                              ? "bg-accent"
                              : "bg-paper/35 group-hover/stage:bg-paper/70"
                          }`}
                        />
                      ))}
                    </span>
                    <span className="mt-2 font-mono text-[11px] text-paper/70">
                      {s.items.length}
                    </span>
                    <span
                      className={`jg-node relative z-10 mt-2 block h-3 w-3 rounded-full border transition-colors duration-300 ${
                        active
                          ? "border-accent bg-accent shadow-[0_0_14px_rgba(237,233,225,0.6)]"
                          : "border-paper/50 bg-ink group-hover/stage:border-accent"
                      }`}
                    />
                    <span className="mt-3 max-w-[6rem] text-center font-mono text-[10px] uppercase leading-tight tracking-wider text-paper/60 md:max-w-none md:text-[11px]">
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ---- Bento grid ---- */}
        {/* ---- Layout switcher ---- */}
        <div className="mb-8 flex flex-col gap-3 md:mb-10 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/50">
            Layout · {LAYOUTS.find((l) => l.id === layout)?.label}
          </p>
          <div
            role="radiogroup"
            aria-label="Project layout"
            className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 py-1"
          >
            {LAYOUTS.map((l) => {
              const on = l.id === layout;
              return (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => changeLayout(l.id)}
                  data-cursor="link"
                  title={l.label}
                  className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 font-mono text-[11px] uppercase tracking-wider transition-all duration-300 ${
                    on
                      ? "border-accent bg-accent text-ink"
                      : "border-paper/15 text-paper/60 hover:border-paper/40 hover:text-paper"
                  }`}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
                    <path d={l.icon} />
                  </svg>
                  <span>{l.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div ref={contentRef} key={layout}>
          {layout === "grid" ? (
            <div
              ref={gridRef}
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6 lg:gap-6"
            >
              {projects.map((project) => {
                const pos = visible.indexOf(project);
                if (pos === -1) return null;
                const featured = pos < f;
                const span = [
                  featured || visible.length === 1 ? "lg:col-span-3" : "lg:col-span-2",
                  visible.length === 1 ? "lg:col-start-2 lg:col-end-6" : "",
                  oddForMd && pos === 0 ? "md:col-span-2" : "",
                ].join(" ");
                return (
                  <div key={project.slug} data-flip-id={project.slug} className={span}>
                    <ProjectCard
                      project={project}
                      featured={featured}
                      onOpen={setSelected}
                      onDescribe={setDescProject}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            (() => {
              const Active = LAYOUTS.find((l) => l.id === layout)?.Component;
              return Active ? (
                <Active
                  key={filter}
                  items={visible}
                  onOpen={setSelected}
                  onDescribe={setDescProject}
                />
              ) : null;
            })()
          )}
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
      <DescriptionModal
        project={descProject}
        onClose={() => setDescProject(null)}
      />
    </section>
  );
}
