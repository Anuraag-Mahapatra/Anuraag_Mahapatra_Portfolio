import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Copy, Check, ArrowUpRight, Mail } from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1];
const EMAIL_ADDRESS = 'a.mahapatra3000@gmail.com';

const EXPERIENCE = [
  {
    id: 'hackctf-coord',
    role: 'Event Coordinator — HackCTF',
    org: 'OUTR HackFest × OffSecDiary',
    period: '2026.11',
    summary:
      'Organized and led the first offline Jeopardy-style CTF at OUTR with 60+ challenges, platform hosting, and a hands-on cybersecurity workshop.',
  },
  {
    id: 'energy-club',
    role: 'Coordinator & Cybersecurity Pathway Mentor',
    org: 'Energy Club, OUTR',
    period: '2026.08 – PRESENT',
    summary:
      'Leading club operations, technical fest planning, and mentoring student cohorts through Linux fundamentals, offensive tooling, and CTF methodologies.',
  },
  {
    id: 'uptoskills-intern',
    role: 'Cybersecurity Intern (Team Lead)',
    org: 'UpToSkills',
    period: '2026.08 – 2026.11',
    summary:
      'Conducted target reconnaissance, OSINT gathering, and SQLmap testing before advancing to oversee daily intern activity reviews and group captains.',
  },
  {
    id: 'inamigos-intern',
    role: 'Web Development Intern',
    org: 'InAmigos Foundation',
    period: '2026.08 – 2026.09',
    summary:
      'Delivered responsive front-end pages, UI/UX audits, and Figma prototypes; awarded Top Performer recognition and Letter of Recommendation.',
  },
];

const SKILL_GROUPS = [
  {
    id: 'offensive',
    label: '01 // Offensive Security',
    items: [
      'Penetration Testing (VAPT)',
      'Web Exploitation (SQLi, OWASP Top 10)',
      'OSINT & Recon',
      'Log Forensics',
      'CTF Design',
    ],
  },
  {
    id: 'toolchain',
    label: '02 // Security Toolchain',
    items: [
      'Burp Suite',
      'Wireshark',
      'Nmap',
      'SQLmap',
      'Gobuster',
      'FFUF',
      'Nikto',
      'Netcat',
      'OpenSSL',
      'Kali Linux',
    ],
  },
  {
    id: 'engineering',
    label: '03 // Engineering & Labs',
    items: [
      'Python',
      'JavaScript (ES2023+)',
      'React',
      'Tailwind CSS',
      'Node.js & MongoDB',
      'C++',
      'Arduino UNO',
      'PortSwigger Academy',
      'TryHackMe',
      'picoCTF',
    ],
  },
];

export default function ExperienceAndContact() {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      window.location.href = `mailto:${EMAIL_ADDRESS}`;
    }
  }, []);

  return (
    <>
      {/* Experience & Technical Arsenal */}
      <section id="experience" className="scroll-mt-28 py-24">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Timeline */}
          <div className="lg:col-span-7">
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-emerald-400">
              03 // Operation Logs
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-50">
              Leadership &amp; security internships.
            </h2>

            <div className="mt-10 divide-y divide-white/10 border-t border-b border-white/10">
              {EXPERIENCE.map((item) => (
                <div
                  key={item.id}
                  className="group py-6 transition-colors duration-200 hover:bg-white/[0.015]"
                >
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="text-base font-semibold tracking-[-0.01em] text-zinc-100 transition-colors duration-200 group-hover:text-emerald-300">
                      {item.role}
                    </h3>
                    <span className="font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-500 tabular-nums">
                      [{item.period}]
                    </span>
                  </div>
                  <p className="mt-1 font-['Geist_Mono',ui-monospace,monospace] text-xs text-emerald-400">
                    {item.org}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="lg:col-span-5">
            <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-emerald-400">
              Technical Arsenal
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-zinc-50">
              Tools &amp; stack.
            </h2>

            <div className="mt-10 space-y-5">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="rounded-2xl border border-white/10 bg-[#0A0E12]/90 p-5"
                >
                  <h3 className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-wider text-emerald-400/90">
                    {group.label}
                  </h3>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <motion.span
                        key={`${group.id}-${skill}`}
                        whileHover={{ y: -1 }}
                        className="rounded border border-white/10 bg-white/[0.02] px-2.5 py-1 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-300 transition-colors duration-150 hover:border-emerald-500/40 hover:text-emerald-200"
                      >
                        {skill}
                      </motion.span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <hr className="border-white/10" />

      {/* Minimalist Hacker Contact Section */}
      <section id="contact" className="scroll-mt-28 py-24">
        <div className="rounded-3xl border border-emerald-500/25 bg-[#0A0E12]/95 p-8 shadow-[0_0_40px_rgba(16,185,129,0.05)] sm:p-12">
          <p className="font-['Geist_Mono',ui-monospace,monospace] text-xs uppercase tracking-widest text-emerald-400">
            04 // Establish Connection
          </p>
          <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-4xl">
            Open to cybersecurity internships, VAPT roles &amp; CTF collaborations.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Based in Bhubaneswar, Odisha. Reach out directly via email or connect
            on GitHub and LinkedIn.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              onClick={handleCopyEmail}
              whileTap={{ scale: 0.97 }}
              className="inline-flex min-w-[250px] items-center justify-center gap-2.5 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors duration-200 hover:bg-emerald-300"
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, scale: 0.95, filter: 'blur(2px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.95, filter: 'blur(2px)' }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="inline-flex items-center gap-2"
                  >
                    <Check className="h-4 w-4" />
                    Copied to clipboard
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.95, filter: 'blur(2px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.95, filter: 'blur(2px)' }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className="inline-flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    {EMAIL_ADDRESS}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.a
              href={`mailto:${EMAIL_ADDRESS}`}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#06080A] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-emerald-500/40 hover:text-emerald-300"
            >
              <Mail className="h-4 w-4 text-emerald-400" />
              Open Mail App
            </motion.a>

            <motion.a
              href="https://github.com/Anuraag-Mahapatra"
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#06080A] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-emerald-500/40 hover:text-emerald-300"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
            </motion.a>

            <motion.a
              href="https://www.linkedin.com/in/anuraag-mahapatra-1033b933b"
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#06080A] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:border-emerald-500/40 hover:text-emerald-300"
            >
              LinkedIn
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
            </motion.a>
          </div>
        </div>
      </section>
    </>
  );
}