import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ShieldAlert, FileText } from 'lucide-react';
import { PROJECTS, WRITEUPS } from '../data/portfolioData';

const EASE_OUT = [0.23, 1, 0.32, 1];
const PROJECT_CATEGORIES = ['All', 'Cybersecurity', 'Web Dev'];

export default function WorkAndWriteups({ onSelectItem }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((project) => project.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <>
      {/* 03 // Selected Operations (Projects Only) */}
      <section id="work" className="scroll-mt-24 py-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-emerald-400">
              03 // Selected Operations
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-4xl">
              Platforms, sandboxes &amp; tooling.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex w-fit items-center gap-1 rounded-full border border-white/10 bg-[#0A0E12] p-1"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`pressable relative rounded-full px-3.5 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium ${
                    isSelected
                      ? 'text-zinc-950'
                      : 'text-zinc-400 hover:text-emerald-300'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeProjectCategory"
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="absolute inset-0 rounded-full bg-emerald-400"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.96,
                  transition: { duration: 0.16, ease: EASE_OUT },
                }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                onClick={() => onSelectItem(project)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectItem(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${project.title}`}
                className="hover-card group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#0A0E12] p-6 hover:border-emerald-500/40"
              >
                <div>
                  <div className="flex items-center justify-between font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-500 tabular-nums">
                    <span className="text-emerald-400/90">{project.path}</span>
                    <span>{project.period}</span>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-zinc-100 transition-colors duration-200 group-hover:text-emerald-300">
                      {project.title}
                    </h3>
                    <ArrowUpRight className="hover-arrow mt-0.5 h-4 w-4 shrink-0 text-zinc-500 group-hover:text-emerald-400" />
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 3).map((tech) => (
                      <span
                        key={`${project.id}-${tech}`}
                        className="rounded border border-white/10 bg-white/[0.02] px-2 py-0.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-emerald-400 tabular-nums">
                    {project.metric}
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <hr className="border-white/10" />

      {/* 04 // Read-Only Security Writeups Hub */}
      <section id="writeups" className="scroll-mt-24 py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-emerald-400">
              04 // Security Writeups
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-4xl">
              Vulnerability assessments &amp; bug reports.
            </h2>
          </div>

          <span className="font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-500 tabular-nums">
            {WRITEUPS.length} {WRITEUPS.length === 1 ? 'Report' : 'Reports'} Published
          </span>
        </div>

        <div className="mt-10 space-y-4">
          {WRITEUPS.map((report) => (
            <article
              key={report.id}
              className="hover-card group rounded-2xl border border-emerald-500/25 bg-[#0A0E12] p-6 hover:border-emerald-500/50 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 font-['Geist_Mono',ui-monospace,monospace] text-xs tabular-nums">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] text-amber-300">
                    <ShieldAlert className="h-3 w-3" />
                    {report.severity}
                  </span>
                  <span className="text-emerald-400">{report.cwe}</span>
                  <span className="text-zinc-600">·</span>
                  <span className="text-zinc-400">{report.target}</span>
                </div>
                <time dateTime={report.date} className="text-zinc-500">
                  {report.date}
                </time>
              </div>

              <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-zinc-50 sm:text-2xl">
                {report.title}
              </h3>

              <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-zinc-400">
                {report.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex flex-wrap gap-1.5">
                  {report.tags.map((tag) => (
                    <span
                      key={`${report.id}-${tag}`}
                      className="rounded border border-white/10 bg-white/[0.02] px-2.5 py-0.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Real crawlable link for SEO that also opens the swipeable reader drawer */}
                <a
                  href={`?writeup=${report.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onSelectItem(report);
                  }}
                  className="pressable inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Read Full Report
                  <ArrowUpRight className="hover-arrow h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}