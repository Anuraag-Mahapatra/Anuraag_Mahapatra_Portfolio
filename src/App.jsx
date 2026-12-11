import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from 'motion/react';
import {
  ArrowUpRight,
  Terminal,
  ShieldCheck,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import ProjectShowcase from './ProjectShowcase';
import ExperienceAndContact from './ExperienceAndContact';

const EASE_OUT = [0.22, 1, 0.36, 1];

const NAV_ITEMS = [
  { id: 'overview', label: '01.Overview' },
  { id: 'work', label: '02.Work' },
  { id: 'experience', label: '03.Logs' },
  { id: 'contact', label: '04.Connect' },
];

const METRICS = [
  { id: 'ctf-challenges', value: '60', label: 'CTF Challenges Authored' },
  { id: 'bandit-levels', value: '33/33', label: 'OverTheWire Bandit' },
  { id: 'max-points', value: '7,100', label: 'HackCTF Arena Points' },
  { id: 'semester', value: '5th Sem', label: 'B.Tech EE · OUTR' },
];

const TERMINAL_COMMANDS = {
  help: 'Available commands: whoami, skills, ctf, contact, clear',
  whoami:
    'anuraag_mahapatra // B.Tech EE @ OUTR Bhubaneswar | Coordinator @ Energy Club | Offensive Security & CTF Developer',
  skills:
    'Burp Suite · Wireshark · Nmap · SQLmap · Gobuster · FFUF · Python · React · Node.js · Kali Linux',
  ctf: 'HackCTF 2026 (60 challenges, Event Coordinator) | OverTheWire Bandit (33/33) | PortSwigger Academy | picoCTF | Seasides CTF',
  contact:
    'email: a.mahapatra3000@gmail.com | github: github.com/Anuraag-Mahapatra',
};

const QUICK_CMDS = ['whoami', 'ctf', 'skills', 'contact'];

const heroContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

const heroItem = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.38, ease: EASE_OUT },
  },
};

export default function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [cmdInput, setCmdInput] = useState('');
  const [terminalLog, setTerminalLog] = useState([
    {
      id: 'boot-1',
      cmd: 'whoami',
      output: TERMINAL_COMMANDS.whoami,
    },
  ]);
  const terminalEndRef = useRef(null);

  // Spring-physics cursor spotlight (Emil Kowalski decorative spring pattern)
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.5 });
  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${springX}px ${springY}px, rgba(16, 185, 129, 0.09), transparent 70%)`;

  const handlePointerMove = useCallback(
    (event) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    },
    [mouseX, mouseY]
  );

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [terminalLog]);

  const handleNavClick = useCallback((id) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const executeCommand = useCallback((rawCmd) => {
    const clean = rawCmd.trim().toLowerCase();
    if (!clean) return;

    if (clean === 'clear') {
      setTerminalLog([]);
      return;
    }

    const output =
      TERMINAL_COMMANDS[clean] ||
      `bash: ${clean}: command not found. Type 'help' for available commands.`;

    setTerminalLog((prev) => [
      ...prev.slice(-5),
      { id: `${clean}-${Date.now()}`, cmd: clean, output },
    ]);
  }, []);

  const handleTerminalSubmit = useCallback(
    (event) => {
      event.preventDefault();
      executeCommand(cmdInput);
      setCmdInput('');
    },
    [cmdInput, executeCommand]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        onPointerMove={handlePointerMove}
        className="relative min-h-screen overflow-x-clip bg-[#06080A] text-zinc-100 antialiased selection:bg-emerald-500/25 selection:text-emerald-200 font-['Geist','Inter',system-ui,sans-serif]"
      >
        {/* Tactical Grid + Spring Spotlight + Subtle Scanlines */}
        <div
          aria-hidden="true"
          className="cyber-grid pointer-events-none fixed inset-0 opacity-70"
        />
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBg }}
          className="pointer-events-none fixed inset-0"
        />
        <div
          aria-hidden="true"
          className="scanlines pointer-events-none fixed inset-0 opacity-20"
        />

        {/* Floating Tactical Pill Navigation */}
        <header className="fixed inset-x-0 top-5 z-40 flex justify-center px-4">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-[#080B0E]/85 p-1.5 shadow-[0_0_30px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            <span className="hidden items-center gap-2 pl-3 pr-2 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-emerald-400 sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              SYS.ONLINE
            </span>
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  whileTap={{ scale: 0.97 }}
                  className={`relative rounded-full px-3.5 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-zinc-950'
                      : 'text-zinc-400 hover:text-emerald-300'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                      className="absolute inset-0 rounded-full bg-emerald-400"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.button>
              );
            })}
          </nav>
        </header>

        <main className="relative z-10 mx-auto max-w-5xl px-6 pt-32 pb-24 sm:px-8">
          {/* Editorial Hacker Hero */}
          <motion.section
            id="overview"
            variants={heroContainer}
            initial="hidden"
            animate="visible"
            className="scroll-mt-32 pb-20"
          >
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              {/* Left Column: Editorial Identity */}
              <div className="lg:col-span-7">
                <motion.div
                  variants={heroItem}
                  className="mb-6 flex flex-wrap items-center gap-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-400"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    STATUS: SEEKING_INTERNSHIP
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500/80" />
                    Bhubaneswar, IN
                  </span>
                </motion.div>

                <motion.h1
                  variants={heroItem}
                  className="text-4xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-5xl sm:leading-[1.08]"
                >
                  Anuraag Mahapatra
                  <span className="mt-1 block text-zinc-400">
                    Offensive security &amp;{' '}
                    <span className="text-emerald-400">CTF engineering.</span>
                  </span>
                </motion.h1>

                <motion.p
                  variants={heroItem}
                  className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400"
                >
                  B.Tech Electrical Engineering student at OUTR and Coordinator
                  of the Energy Club. I specialize in web exploitation,
                  vulnerability assessment, custom offensive tooling, and
                  designing offline Capture The Flag arenas.
                </motion.p>

                <motion.div
                  variants={heroItem}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <motion.button
                    type="button"
                    onClick={() => handleNavClick('work')}
                    whileTap={{ scale: 0.97 }}
                    className="group inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors duration-200 hover:bg-emerald-300"
                  >
                    <Terminal className="h-4 w-4" />
                    Inspect Operations
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </motion.button>

                  <motion.a
                    href="https://github.com/Anuraag-Mahapatra"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0F13] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium text-zinc-200 transition-colors duration-200 hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                  </motion.a>

                  <motion.a
                    href="https://www.linkedin.com/in/anuraag-mahapatra-1033b933b"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0F13] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium text-zinc-200 transition-colors duration-200 hover:border-emerald-500/40 hover:text-emerald-300"
                  >
                    LinkedIn
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
                  </motion.a>
                </motion.div>
              </div>

              {/* Right Column: Live Interactive Hacker Terminal */}
              <motion.div
                variants={heroItem}
                className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#080B0E]/95 shadow-[0_0_40px_rgba(16,185,129,0.06)] lg:col-span-5"
              >
                <div className="flex items-center justify-between border-b border-white/10 bg-[#0C1116] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-zinc-300">
                      anuraag@outr:~/sec
                    </span>
                  </div>
                  <span className="text-emerald-400">SSH · 200 OK</span>
                </div>

                {/* Quick Command Chips */}
                <div className="flex flex-wrap gap-1.5 border-b border-white/5 bg-[#0A0E12] px-3 py-2">
                  {QUICK_CMDS.map((cmd) => (
                    <motion.button
                      key={cmd}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => executeCommand(cmd)}
                      className="rounded border border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-emerald-300 transition-colors duration-150 hover:border-emerald-400/50 hover:bg-emerald-500/15"
                    >
                      ./{cmd}
                    </motion.button>
                  ))}
                </div>

                {/* Terminal Output */}
                <div className="h-48 space-y-3 overflow-y-auto p-4 font-['Geist_Mono',ui-monospace,monospace] text-xs leading-relaxed">
                  {terminalLog.map((entry) => (
                    <div key={entry.id}>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        <span>{entry.cmd}</span>
                      </div>
                      <p className="mt-1 pl-5 text-zinc-300">{entry.output}</p>
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>

                {/* Interactive Command Input */}
                <form
                  onSubmit={handleTerminalSubmit}
                  className="flex items-center gap-2 border-t border-white/10 bg-[#0A0E12] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs"
                >
                  <span className="text-emerald-400">$</span>
                  <input
                    type="text"
                    value={cmdInput}
                    onChange={(event) => setCmdInput(event.target.value)}
                    placeholder="type 'help', 'ctf', 'skills'..."
                    aria-label="Interactive terminal command input"
                    className="w-full bg-transparent text-zinc-100 placeholder-zinc-600 focus:outline-none"
                  />
                </form>
              </motion.div>
            </div>

            {/* Tactical Metrics Strip */}
            <motion.div
              variants={heroItem}
              className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4"
            >
              {METRICS.map((metric) => (
                <div
                  key={metric.id}
                  className="bg-[#090D11]/95 p-5 transition-colors duration-200 hover:bg-[#0D1318]"
                >
                  <p className="font-['Geist_Mono',ui-monospace,monospace] text-2xl font-semibold tracking-tight text-emerald-400 tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">{metric.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.section>

          <hr className="border-white/10" />

          {/* Selected Work & Writeup */}
          <ProjectShowcase />

          <hr className="border-white/10" />

          {/* Experience, Arsenal & Contact */}
          <ExperienceAndContact />
        </main>

        <footer className="relative z-10 border-t border-white/10 py-8">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-500 sm:flex-row sm:px-8">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              anuraag@outr // Bhubaneswar, India
            </span>
            <span className="tabular-nums">2026 · React + Motion</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}