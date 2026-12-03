"use client";

/** Download icon shared by every résumé button. */
export function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" />
    </svg>
  );
}

/**
 * Prominent résumé download. `variant="floating"` is the always-visible pill
 * pinned to the top-right corner; `variant="hero"` is the large call to action.
 */
export default function ResumeButton({
  variant = "hero",
  className = "",
}: {
  variant?: "hero" | "floating" | "footer";
  className?: string;
}) {
  const base =
    "resume-btn group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-accent font-semibold text-ink transition-transform duration-300 ease-out-expo hover:scale-[1.05]";
  const size =
    variant === "hero"
      ? "px-7 py-3.5 text-[15px]"
      : variant === "floating"
        ? "px-3.5 py-2 text-[12px] shadow-[0_8px_30px_-6px_rgba(237,233,225,0.45)] md:px-4 md:py-2.5 md:text-[13px]"
        : "px-5 py-2.5 text-sm";

  return (
    <a
      href="/resume.pdf"
      download="Muhammad-Shaheer-Resume.pdf"
      data-cursor="link"
      aria-label="Download résumé (PDF)"
      className={`${base} ${size} ${className}`}
    >
      <DownloadIcon className="transition-transform duration-300 group-hover:translate-y-0.5" />
      <span>{variant === "floating" ? "Résumé" : "Download résumé"}</span>
    </a>
  );
}

/** Fixed top-right résumé pill with a soft pulsing halo. */
export function FloatingResume() {
  return (
    <div className="fixed right-4 top-4 z-[60] md:right-8 md:top-6">
      <span
        aria-hidden="true"
        className="resume-halo pointer-events-none absolute inset-0 rounded-full"
      />
      <ResumeButton variant="floating" />
    </div>
  );
}
