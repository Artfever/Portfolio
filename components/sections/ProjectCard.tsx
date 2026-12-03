"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Project } from "@/data/projects";
import ProjectArt from "./ProjectArt";

const primaryBtn =
  "inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-[13px] font-medium text-ink transition-transform duration-300 ease-out-expo hover:scale-[1.04]";
const outlineBtn =
  "inline-flex items-center gap-2 rounded-full border border-paper/25 px-4 py-2 text-[13px] font-medium text-paper transition-colors duration-300 hover:border-accent hover:text-accent";

const MAX_CHIPS = 5;

/**
 * 3D tilt project card. On fine pointers the card tilts toward the cursor,
 * a spotlight + border glow follow the pointer, and the poster drifts the
 * opposite way for a sense of depth. Media is black & white and returns to
 * colour on hover. Touch / reduced-motion users get a flat card.
 */
export default function ProjectCard({
  project,
  featured = false,
  onOpen,
  onDescribe,
}: {
  project: Project;
  featured?: boolean;
  onOpen: (p: Project) => void;
  onDescribe: (p: Project) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const tiltOk = useRef(false);
  const [inView, setInView] = useState(false);
  const hasVideo = Boolean(project.videoSrc);
  const hasArt = Boolean(project.animation || project.art);
  const showsVideoThumb = !hasArt && hasVideo;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    tiltOk.current = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;

    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el || !tiltOk.current) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width; // 0..1
    const py = (e.clientY - r.top) / r.height;
    const strength = featured ? 5 : 8;
    el.style.setProperty("--rx", `${(0.5 - py) * strength}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * strength * 1.2}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    el.style.setProperty("--dx", `${(px - 0.5) * 2}`);
    el.style.setProperty("--dy", `${(py - 0.5) * 2}`);
  };

  const onPointerEnter = () => {
    cardRef.current?.classList.add("is-tilting");
    if (showsVideoThumb)
      videoRef.current?.play().catch(() => {
        /* autoplay can reject; ignore */
      });
  };

  const onPointerLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.classList.remove("is-tilting");
      ["--rx", "--ry", "--dx", "--dy"].forEach((v) => el.style.removeProperty(v));
    }
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.currentTime = 0.1;
    }
  };

  const mediaClass =
    "h-full w-full object-cover grayscale transition-all duration-700 ease-out-expo group-hover:grayscale-0";

  return (
    <article
      ref={cardRef}
      onPointerMove={onPointerMove}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="tilt-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-paper/10 bg-paper/[0.03] backdrop-blur-sm"
    >
      {/* pointer spotlight + glowing border (pure CSS, driven by --mx/--my) */}
      <span className="tilt-spot" aria-hidden="true" />
      <span className="tilt-border" aria-hidden="true" />

      {/* poster */}
      <div
        className={`relative w-full overflow-hidden bg-paper/5 ${
          featured ? "aspect-[16/8]" : "aspect-video"
        }`}
      >
        <div className="tilt-parallax absolute inset-0">
          {hasArt ? (
            <ProjectArt
              variant={project.animation}
              art={project.art}
              className="grayscale transition-[filter] duration-700 ease-out-expo group-hover:grayscale-0"
            />
          ) : showsVideoThumb ? (
            inView && (
              <video
                ref={videoRef}
                src={`${project.videoSrc}#t=0.1`}
                muted
                loop
                playsInline
                preload="metadata"
                className={mediaClass}
              />
            )
          ) : project.posterSrc ? (
            <Image
              src={project.posterSrc}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain grayscale transition-all duration-700 ease-out-expo group-hover:grayscale-0"
            />
          ) : null}
        </div>
        {/* fade the poster into the card body */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/70 to-transparent" />
        {hasVideo && (
          <span className="absolute right-4 top-4 rounded-full bg-ink/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-paper/70 backdrop-blur-sm">
            ● Video
          </span>
        )}
      </div>

      {/* content */}
      <div className="relative flex flex-1 flex-col p-6">
        <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-accent/70">
          {project.category}
        </p>
        <h3
          className={`font-bold tracking-tight ${
            featured ? "text-3xl md:text-4xl" : "text-2xl"
          }`}
        >
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-paper/60">
          {project.summary}
        </p>

        <StackChips project={project} className="mt-4" />

        <ProjectActions
          project={project}
          onOpen={onOpen}
          onDescribe={onDescribe}
          className="mt-auto pt-6"
        />
      </div>
    </article>
  );
}

/** Stack badges — first few technologies plus a "+n" overflow count. */
export function StackChips({
  project,
  max = MAX_CHIPS,
  className = "",
}: {
  project: Project;
  max?: number;
  className?: string;
}) {
  const extra = project.stack.length - max;
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {project.stack.slice(0, max).map((tech) => (
        <li
          key={tech}
          className="rounded-full border border-paper/15 px-2.5 py-1 font-mono text-[11px] text-paper/60 transition-colors duration-300 group-hover:border-paper/25"
        >
          {tech}
        </li>
      ))}
      {extra > 0 && (
        <li className="rounded-full px-1 py-1 font-mono text-[11px] text-paper/40">
          +{extra}
        </li>
      )}
    </ul>
  );
}

/** Watch video / View project / Code / Description — shared by every layout. */
export function ProjectActions({
  project,
  onOpen,
  onDescribe,
  className = "",
}: {
  project: Project;
  onOpen: (p: Project) => void;
  onDescribe: (p: Project) => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-2.5 ${className}`}>
      {project.videoSrc && (
        <button
          type="button"
          onClick={() => onOpen(project)}
          data-cursor="view"
          className={primaryBtn}
          aria-label={`Watch video for ${project.title}`}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M2 1.5v9l8-4.5-8-4.5z" />
          </svg>
          Watch video
        </button>
      )}

      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noreferrer"
          data-cursor="link"
          className={primaryBtn}
        >
          View project <span aria-hidden="true">↗</span>
        </a>
      )}

      {project.repoUrl && (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          data-cursor="link"
          className={outlineBtn}
        >
          Code <span aria-hidden="true">↗</span>
        </a>
      )}

      <button
        type="button"
        onClick={() => onDescribe(project)}
        data-cursor="view"
        className={outlineBtn}
        aria-label={`Read description of ${project.title}`}
      >
        Description <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
