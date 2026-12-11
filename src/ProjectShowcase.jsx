import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, X, ShieldAlert, Terminal, Copy, Check } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1];

const CATEGORIES = ['All', 'Cybersecurity', 'Web Dev', 'Writeups'];

const PROJECTS = [
  {
    id: 'hackctf-2026',
    index: '01',
    path: '~/ops/hackctf-2026',
    title: 'HackCTF Platform & 60-Challenge Suite',
    category: 'Cybersecurity',
    period: 'Nov 2026',
    metric: '60 Challenges · 7,100 Pts',
    summary:
      'Offline Jeopardy-style CTF platform built for OUTR HackFest 2026 (TechSoc × Energy × OffSecDiary) with a built-in browser Linux sandbox.',
    details: [
      'Engineered a zero-dependency multi-threaded Python HTTP server with salted SHA-256 team authentication and rate-limited flag submission.',
      'Built an interactive browser-based Linux terminal sandbox supporting pipes, wildcards, and 25+ core utilities (grep, base64, xxd, morse, caesar, vigenere).',
      'Authored 60 deterministic challenges across Easy, Medium, and Hard tiers, culminating in the 300-point Final Vault boss challenge.',
    ],
    stack: ['Python', 'Linux Sandbox', 'Cryptography', 'Forensics', 'HTML/JS'],
    repoUrl: 'https://github.com/Anuraag-Mahapatra',
  },
  {
    id: 'sql-heist-neon',
    index: '02',
    path: '~/ops/sql-heist-neon',
    title: 'SQL-heist (Project-NEON)',
    category: 'Cybersecurity',
    period: 'Sep 2026',
    metric: 'Multi-Stage SQLi',
    summary:
      'Gamified multi-stage SQL injection sandbox simulating a reactor control grid linked to an Arduino UNO hardware interface for TechExpo.',
    details: [
      'Designed chained SQL injection exploitation paths moving from authentication bypass to turbine control overrides.',
      'Bridged web exploitation state directly to physical Arduino UNO indicators for live campus demonstrations.',
    ],
    stack: ['SQL Injection', 'Python', 'Arduino UNO', 'Web Security'],
    repoUrl: 'https://github.com/Anuraag-Mahapatra',
  },
  {
    id: 'owasp-juice-shop-writeup',
    index: '03',
    path: '~/writeups/juice-shop-sqli.md',
    title: 'OWASP Juice Shop — SQLi Login Bypass',
    category: 'Writeups',
    period: 'Nov 2026',
    metric: 'P1 Critical · CWE-89',
    summary:
      'Formal vulnerability writeup documenting targeted authentication bypass via the email parameter in POST /rest/user/login.',
    payload: `curl -s -X POST 'http://localhost:3000/rest/user/login' -H 'Content-Type: application/json' -d '{"email":"uvogin@juice-sh.op'--","password":"1234"}'`,
    details: [
      'Summary: Unparameterized email input allows SQL comment injection to bypass password verification and mint valid JWTs for any user.',
      'Impact: Enables targeted Account Takeover (ATO), administrative privilege escalation, and offline cracking of leaked password hashes inside the returned JWT payload.',
      'Remediation: Enforce parameterized queries or ORM bindings (Sequelize where), verify passwords in application logic with Argon2id/bcrypt, and strip password hashes from JWT claims.',
    ],
    stack: ['Burp Suite', 'OWASP Top 10', 'SQLi', 'CWE-89', 'CWE-287'],
    repoUrl: 'https://github.com/Anuraag-Mahapatra',
    isWriteup: true,
  },
  {
    id: 'nexus-sec',
    index: '04',
    path: '~/web/nexus-sec',
    title: 'NEXUS.SEC',
    category: 'Web Dev',
    period: '2026',
    metric: 'Full-Stack MERN',
    summary:
      'Full-stack MERN web application built to simulate vulnerability assessment, penetration testing workflows, and security reporting.',
    details: [
      'Architected RESTful endpoints with Node.js, Express.js, and MongoDB paired with a responsive React and Tailwind CSS client.',
      'Structured interactive pentest simulation modules to bridge offensive security concepts with clean web interfaces.',
    ],
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB'],
    repoUrl: 'https://github.com/Anuraag-Mahapatra',
  },
  {
    id: 'diy-dirbuster',
    index: '05',
    path: '~/tools/diy-dirbuster.py',
    title: 'DIY_Dirbuster',
    category: 'Cybersecurity',
    period: 'Jul – Aug 2026',
    metric: 'Python CLI Tool',
    summary:
      'Custom command-line directory brute-forcing and web enumeration utility automating hidden endpoint discovery.',
    details: [
      'Built a lightweight wordlist-driven scanner using Python requests and argparse with status-code filtering.',
      'Designed for fast reconnaissance workflows inside Kali Linux virtual environments.',
    ],
    stack: ['Python', 'requests', 'argparse', 'Reconnaissance'],
    repoUrl: 'https://github.com/Anuraag-Mahapatra',
  },
  {
    id: 'inamigos-web',
    index: '06',
    path: '~/web/inamigos-deliverables',
    title: 'InAmigos Foundation Web Deliverables',
    category: 'Web Dev',
    period: 'Aug – Sep 2026',
    metric: 'Top Performer · Task 4',
    summary:
      'Responsive NGO awareness webpage, UI/UX website audits, and Figma feature prototyping delivered during a two-week internship.',
    details: [
      'Audited existing web flows and prototyped improved component hierarchies in Figma.',
      'Earned Internship Completion Certificate, Certificate of Appreciation, Letter of Recommendation, and Top Performer recognition.',
    ],
    stack: ['HTML/CSS', 'JavaScript', 'Figma', 'UI/UX Audit'],
    repoUrl: 'https://github.com/Anuraag-Mahapatra',
  },
];

export default function ProjectShowcase() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeProject, setActiveProject] = useState(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((project) => project.category === selectedCategory);
  }, [selectedCategory]);

  const closeModal = useCallback(() => {
    setActiveProject(null);
    setCopiedPayload(false);
  }, []);

  const handleCopyPayload = useCallback(async (payload) => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      setCopiedPayload(false);
    }
  }, []);

  useEffect(() => {
    if (!activeProject) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, closeModal]);

  return (
    <section id="work" className="scroll-mt-28 py-24">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-emerald-400">
            02 // Selected Operations &amp; Writeups
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-4xl">
            Built for offense, engineered to ship.
          </h2>
        </div>

        {/* Category Filter Pills with layoutId */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="inline-flex w-fit items-center gap-1 rounded-full border border-white/10 bg-[#0A0E12] p-1"
        >
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <motion.button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                whileTap={{ scale: 0.97 }}
                className={`relative rounded-full px-3.5 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium transition-colors duration-200 ${
                  isSelected
                    ? 'text-zinc-950'
                    : 'text-zinc-400 hover:text-emerald-300'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className="absolute inset-0 rounded-full bg-emerald-400"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Project Grid */}
      <motion.div
        layout
        className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              layout
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
              transition={{
                duration: 0.34,
                delay: idx * 0.045,
                ease: EASE_OUT,
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveProject(project)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setActiveProject(project);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Inspect ${project.title}`}
              className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0A0E12]/90 p-6 transition-colors duration-200 hover:border-emerald-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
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
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-400" />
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

      {/* Interactive Project / Writeup Detail Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              key="modal-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 8,
                transition: { duration: 0.18, ease: EASE_OUT },
              }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-emerald-500/30 bg-[#090D11] p-6 shadow-[0_0_50px_rgba(16,185,129,0.12)] sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-400 tabular-nums">
                    {activeProject.isWriteup ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    <span className="text-emerald-400">
                      {activeProject.path}
                    </span>
                    <span>·</span>
                    <span>{activeProject.period}</span>
                  </div>
                  <h3
                    id="modal-title"
                    className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-zinc-50"
                  >
                    {activeProject.title}
                  </h3>
                </div>

                <motion.button
                  type="button"
                  onClick={closeModal}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Close project details"
                  className="rounded-full border border-white/10 p-2 text-zinc-400 transition-colors duration-200 hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                {activeProject.summary}
              </p>

              {activeProject.payload && (
                <div className="mt-4 overflow-hidden rounded-xl border border-emerald-500/20 bg-[#06080A]">
                  <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-400">
                    <span>PoC // Instant Reproduction</span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleCopyPayload(activeProject.payload)}
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300"
                    >
                      {copiedPayload ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </motion.button>
                  </div>
                  <pre className="overflow-x-auto p-3 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-emerald-300">
                    <code>{activeProject.payload}</code>
                  </pre>
                </div>
              )}

              <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm leading-relaxed text-zinc-400">
                {activeProject.details.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {activeProject.stack.map((tech) => (
                  <span
                    key={`modal-${activeProject.id}-${tech}`}
                    className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex items-center justify-end gap-3 border-t border-white/10 pt-5">
                <motion.button
                  type="button"
                  onClick={closeModal}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 transition-colors duration-200 hover:border-white/25 hover:text-white"
                >
                  Close
                </motion.button>
                <motion.a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors duration-200 hover:bg-emerald-300"
                >
                  View on GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </motion.a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}