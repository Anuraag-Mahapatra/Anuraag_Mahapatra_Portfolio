import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check, ArrowUpRight, Mail } from 'lucide-react';
import { PROFILE, EXPERIENCE, SKILL_GROUPS } from '../data/portfolioData';

const EASE_OUT = [0.23, 1, 0.32, 1];

export default function ExperienceAndContact() {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, []);

  return (
    <>
      <section id="experience" className="scroll-mt-24 py-24">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-green-700 dark:text-green-400">
              {'05 // Operation Logs'}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50">
              Leadership &amp; security internships.
            </h2>

            <div className="mt-10 divide-y divide-zinc-200 border-t border-b border-zinc-200 dark:divide-white/10 dark:border-white/10">
              {EXPERIENCE.map((item) => (
                <div
                  key={item.id}
                  className="py-6 transition-colors duration-200 hover:bg-zinc-900/[0.02] dark:hover:bg-white/[0.015]"
                >
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="text-base font-semibold tracking-[-0.01em] text-zinc-950 dark:text-zinc-100">
                      {item.role}
                    </h3>
                    <span className="font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-500 tabular-nums">
                      {`[${item.period}]`}
                    </span>
                  </div>
                  <p className="mt-1 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium text-green-700 dark:text-green-400">
                    {item.org}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-green-700 dark:text-green-400">
              Technical Arsenal
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50">
              Tools &amp; stack.
            </h2>

            <div className="mt-10 space-y-5">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="rounded-2xl border border-zinc-200 bg-white/95 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#0A0E12]/95 dark:shadow-none"
                >
                  <h3 className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-wider text-green-700 dark:text-green-400/90">
                    {group.label}
                  </h3>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={`${group.id}-${skill}`}
                        className="skill-tile rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-700 dark:border-white/10 dark:bg-white/[0.02] dark:text-zinc-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <hr className="border-zinc-200 dark:border-green-500/15" />

      <section id="contact" className="scroll-mt-24 py-24">
        <div className="rounded-3xl border border-green-700/25 bg-white/95 p-8 shadow-[0_8px_32px_rgba(0,0,0,0.04)] sm:p-12 dark:border-green-500/25 dark:bg-[#0A0E12]/95 dark:shadow-none">
          <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-green-700 dark:text-green-400">
            {'06 // Establish Connection'}
          </p>
          <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-4xl dark:text-zinc-50">
            Open to cybersecurity internships, VAPT roles &amp; CTF collaborations.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
            Based in {PROFILE.location}. Copy my email directly or connect via
            GitHub and LinkedIn.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="pressable inline-flex min-w-[250px] items-center justify-center gap-2.5 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-400 dark:text-black dark:hover:bg-green-300"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, scale: 0.96, filter: 'blur(2px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.96, filter: 'blur(2px)' }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="inline-flex items-center gap-2"
                  >
                    <Check className="h-4 w-4" />
                    Copied to clipboard
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.96, filter: 'blur(2px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.96, filter: 'blur(2px)' }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="inline-flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    {PROFILE.email}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <a
              href={`mailto:${PROFILE.email}`}
              className="pressable inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-green-700/50 hover:text-green-800 dark:border-white/10 dark:bg-[#06080A] dark:text-zinc-200 dark:hover:border-green-500/40 dark:hover:text-green-300"
            >
              <Mail className="h-4 w-4 text-green-700 dark:text-green-400" />
              Open Mail App
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable group inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-green-700/50 hover:text-green-800 dark:border-white/10 dark:bg-[#06080A] dark:text-zinc-200 dark:hover:border-green-500/40 dark:hover:text-green-300"
            >
              GitHub
              <ArrowUpRight className="hover-arrow h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable group inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:border-green-700/50 hover:text-green-800 dark:border-white/10 dark:bg-[#06080A] dark:text-zinc-200 dark:hover:border-green-500/40 dark:hover:text-green-300"
            >
              LinkedIn
              <ArrowUpRight className="hover-arrow h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}