"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";
import { skillGroups } from "@/data/skills";
import CodeRain from "./CodeRain";
import SkillSphere from "./SkillSphere";
import TechUsageChart from "./TechUsageChart";

export default function Skills() {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  return (
    <section
      id="skills"
      className="section section-pad relative overflow-hidden"
    >
      <CodeRain />

      <div className="container-wide relative z-10">
        <Reveal className="mb-12 md:mb-16">
          <p className="eyebrow">What I do</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight md:text-7xl">
            Skills
          </h2>
        </Reveal>

        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <Reveal>
            <SkillSphere groups={skillGroups} activeGroup={activeGroup} />
          </Reveal>

          <Reveal className="grid gap-4 sm:grid-cols-2" stagger={0.08}>
            {skillGroups.map((group) => {
              const active = activeGroup === group.title;
              return (
                <div
                  key={group.title}
                  tabIndex={0}
                  onMouseEnter={() => setActiveGroup(group.title)}
                  onMouseLeave={() => setActiveGroup(null)}
                  onFocus={() => setActiveGroup(group.title)}
                  onBlur={() => setActiveGroup(null)}
                  data-cursor="view"
                  className={`rounded-2xl border bg-ink/60 p-5 outline-none backdrop-blur-md transition-all duration-500 ${
                    active
                      ? "-translate-y-1 border-accent/50 shadow-[0_20px_40px_-20px_rgba(237,233,225,0.25)]"
                      : "border-paper/10"
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
                      {group.title}
                    </h3>
                    <span className="font-mono text-[11px] text-paper/40">
                      {group.items.length.toString().padStart(2, "0")}
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className={`rounded-full border px-2.5 py-1 text-[13px] transition-colors duration-300 ${
                          active
                            ? "border-paper/30 text-paper"
                            : "border-paper/10 text-paper/70"
                        }`}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </Reveal>
        </div>

        <TechUsageChart />
      </div>
    </section>
  );
}
