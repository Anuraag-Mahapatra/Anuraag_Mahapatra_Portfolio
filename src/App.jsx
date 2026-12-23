import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowUpRight,
  Terminal,
  ShieldCheck,
  MapPin,
  ChevronRight,
  Command,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react';
import useTheme from './hooks/useTheme';
import {
  PROFILE,
  METRICS,
  TERMINAL_COMMANDS,
  WRITEUPS,
} from './data/portfolioData';
import TerminalBackground from './components/TerminalBackground';
import HackerBootScreen from './components/HackerBootScreen';
import KillChainMoment from './components/KillChainMoment';
import WorkAndWriteups from './components/WorkAndWriteups';
import ExperienceAndContact from './components/ExperienceAndContact';
import DetailDrawer from './components/DetailDrawer';
import CommandPalette from './components/CommandPalette';

const EASE_OUT = [0.23, 1, 0.32, 1];

const NAV_ITEMS = [
  { id: 'overview', label: '01.Overview' },
  { id: 'killchain', label: '02.Exploit' },
  { id: 'work', label: '03.Work' },
  { id: 'writeups', label: '04.Writeups' },
  { id: 'experience', label: '05.Logs' },
];

const QUICK_CMDS = ['whoami', 'ctf', 'writeups', 'skills'];

export default function App() {
  const { theme, isDark, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState('overview');
  const [feedPaused, setFeedPaused] = useState(false);

  const [activeItem, setActiveItem] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('writeup');
    return slug ? WRITEUPS.find((w) => w.id === slug) ?? null : null;
  });

  const [booting, setBooting] = useState(() => {
    const hasWriteupParam = new URLSearchParams(window.location.search).has(
      'writeup'
    );
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    return !hasWriteupParam && !reduced;
  });

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cmdInput, setCmdInput] = useState('');
  const [terminalLog, setTerminalLog] = useState([
    { id: 'boot-1', cmd: 'whoami', output: TERMINAL_COMMANDS.whoami },
  ]);
  const terminalEndRef = useRef(null);

  // Decorative spring spotlight (fine mouse pointers only)
  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.5 });

  // Richer greenish tactical halo in Light Mode; clean phosphor glow in Dark Mode
  const darkSpotlightBg = useMotionTemplate`radial-gradient(500px circle at ${springX}px ${springY}px, rgba(34, 197, 94, 0.13) 0%, rgba(16, 185, 129, 0.05) 42%, transparent 70%)`;
  const lightSpotlightBg = useMotionTemplate`radial-gradient(480px circle at ${springX}px ${springY}px, rgba(22, 163, 74, 0.22) 0%, rgba(34, 197, 94, 0.10) 40%, transparent 72%)`;
  const spotlightBg = isDark ? darkSpotlightBg : lightSpotlightBg;

  const handlePointerMove = useCallback(
    (event) => {
      if (event.pointerType === 'mouse' && !shouldReduceMotion) {
        mouseX.set(event.clientX);
        mouseY.set(event.clientY);
      }
    },
    [mouseX, mouseY, shouldReduceMotion]
  );

  // Global Cmd+K / Ctrl+K shortcut (0ms instant palette)
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setBooting(false);
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  // Active nav indicator via IntersectionObserver
  useEffect(() => {
    const elements = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter(Boolean);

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
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [terminalLog]);

  const handleBootComplete = useCallback(() => {
    setBooting(false);
  }, []);

  const handleSelectItem = useCallback((item) => {
    setActiveItem(item);
    if (item?.type === 'writeup') {
      const url = new URL(window.location.href);
      url.searchParams.set('writeup', item.id);
      window.history.replaceState({}, '', url);
      document.title = `${item.title} — ${PROFILE.name}`;
    }
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setActiveItem(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has('writeup')) {
      url.searchParams.delete('writeup');
      window.history.replaceState({}, '', url);
      document.title = `${PROFILE.name} — Offensive Security, VAPT & CTF Engineering`;
    }
  }, []);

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
        className="relative min-h-screen overflow-x-clip bg-[#F3F6F4] text-zinc-900 antialiased selection:bg-green-700/20 selection:text-green-950 dark:bg-black dark:text-zinc-100 dark:selection:bg-green-500/30 dark:selection:text-green-200"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-green-700 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white dark:focus:bg-green-400 dark:focus:text-black"
        >
          Skip to content
        </a>

        <TerminalBackground paused={feedPaused || booting} isDark={isDark} />

        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlightBg }}
            className="pointer-events-none fixed inset-0 z-[1]"
          />
        )}

        {/* Floating Pill Navigation */}
        <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4">
          <nav
            aria-label="Primary navigation"
            className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-zinc-300/80 bg-white/85 p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.08)] backdrop-blur-md dark:border-green-500/25 dark:bg-black/85 dark:shadow-[0_10px_35px_rgba(0,0,0,0.8)]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`pressable relative shrink-0 rounded-full px-3 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium ${
                    isActive
                      ? 'text-white dark:text-black'
                      : 'text-zinc-600 hover:text-green-700 dark:text-zinc-400 dark:hover:text-green-300'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="absolute inset-0 rounded-full bg-green-700 dark:bg-green-400"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}

            {/* Blur-Masked Sun / Moon Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="pressable ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-zinc-100/80 text-zinc-700 hover:border-green-700/50 hover:text-green-800 dark:border-green-500/25 dark:bg-green-500/5 dark:text-green-400 dark:hover:border-green-400/50 dark:hover:bg-green-500/15"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDark ? (
                  <motion.span
                    key="sun"
                    initial={{
                      opacity: 0,
                      scale: 0.85,
                      rotate: -25,
                      filter: 'blur(2px)',
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotate: 0,
                      filter: 'blur(0px)',
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.85,
                      rotate: 25,
                      filter: 'blur(2px)',
                    }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="inline-flex"
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{
                      opacity: 0,
                      scale: 0.85,
                      rotate: 25,
                      filter: 'blur(2px)',
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotate: 0,
                      filter: 'blur(0px)',
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.85,
                      rotate: -25,
                      filter: 'blur(2px)',
                    }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="inline-flex"
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setFeedPaused((prev) => !prev)}
              aria-label={
                feedPaused
                  ? 'Resume background terminal feed'
                  : 'Pause background terminal feed'
              }
              title={
                feedPaused ? 'Resume terminal feed' : 'Pause terminal feed'
              }
              className="pressable flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-zinc-100/80 text-zinc-700 hover:border-green-700/50 hover:text-green-800 dark:border-green-500/20 dark:bg-green-500/5 dark:text-green-400 dark:hover:border-green-400/50 dark:hover:bg-green-500/15"
            >
              {feedPaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick command palette (Ctrl+K)"
              className="pressable hidden shrink-0 items-center gap-1 rounded-full border border-zinc-300 bg-zinc-100/80 px-2.5 py-1.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-700 hover:border-green-700/50 hover:text-green-800 sm:inline-flex dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-green-500/40 dark:hover:text-green-300"
            >
              <Command className="h-3 w-3" />
              <span>K</span>
            </button>
          </nav>
        </header>

        <main
          id="main-content"
          className="relative z-10 mx-auto max-w-5xl px-6 pt-28 pb-20 sm:px-8"
        >
          {/* 01 // Choreographed Editorial Hero */}
          <section
            id="overview"
            className="flex min-h-[calc(100vh-7rem)] scroll-mt-28 flex-col justify-center pb-16"
          >
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: booting ? 0 : 1 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="mb-6 flex flex-wrap items-center gap-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-600 dark:text-zinc-400"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-green-700/25 bg-white/85 px-3 py-1 text-green-800 backdrop-blur-xs dark:border-green-500/35 dark:bg-black/80 dark:text-green-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-600 dark:bg-green-400" />
                    {PROFILE.status}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300/80 bg-white/85 px-3 py-1 backdrop-blur-xs dark:border-white/10 dark:bg-black/80">
                    <MapPin className="h-3.5 w-3.5 text-green-700 dark:text-green-400" />
                    {PROFILE.location}
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={
                    booting ? { opacity: 0, y: 12 } : { opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                >
                  <h1 className="text-4xl font-semibold tracking-[-0.03em] text-zinc-950 sm:text-5xl sm:leading-[1.08] dark:text-zinc-50">
                    {PROFILE.name}
                    <span className="mt-1 block text-zinc-500 dark:text-zinc-400">
                      Offensive security &amp;{' '}
                      <span className="text-green-700 dark:text-green-400">
                        CTF engineering.
                      </span>
                    </span>
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {PROFILE.bio}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={
                    booting ? { opacity: 0, y: 6 } : { opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT }}
                  className="mt-8 flex flex-wrap items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick('work')}
                    className="pressable group inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 dark:bg-green-400 dark:text-black dark:hover:bg-green-300"
                  >
                    <Terminal className="h-4 w-4" />
                    Inspect Operations
                    <ArrowUpRight className="hover-arrow h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectItem(WRITEUPS[0])}
                    className="pressable inline-flex items-center gap-2 rounded-full border border-green-700/35 bg-white/90 px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium text-green-800 backdrop-blur-xs hover:bg-green-50 dark:border-green-500/40 dark:bg-black/85 dark:text-green-300 dark:hover:bg-green-500/15"
                  >
                    Read SQLi Writeup
                  </button>
                </motion.div>
              </div>

              {/* Live SSH Terminal */}
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={
                  booting
                    ? { opacity: 0, y: 8, scale: 0.97 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                transition={{ duration: 0.45, delay: 0.07, ease: EASE_OUT }}
                className="overflow-hidden rounded-2xl border border-zinc-900/20 bg-[#050806] shadow-[0_18px_45px_rgba(0,0,0,0.14)] lg:col-span-5 dark:border-green-500/35 dark:bg-black/90 dark:shadow-[0_0_45px_rgba(34,197,94,0.1)]"
              >
                <div className="flex items-center justify-between border-b border-green-500/20 bg-[#08100B] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-green-400/80">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                    <span className="ml-2 text-green-300">{PROFILE.handle}</span>
                  </div>
                  <span className="text-green-400">SSH · LIVE</span>
                </div>

                <div className="flex flex-wrap gap-1.5 border-b border-green-500/15 bg-black px-3 py-2">
                  {QUICK_CMDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => executeCommand(cmd)}
                      className="pressable rounded border border-green-500/25 bg-green-500/10 px-2 py-0.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-green-300 hover:border-green-400/60 hover:bg-green-500/20"
                    >
                      {`./${cmd}`}
                    </button>
                  ))}
                </div>

                <div className="h-48 space-y-3 overflow-y-auto bg-black/95 p-4 font-['Geist_Mono',ui-monospace,monospace] text-xs leading-relaxed">
                  {terminalLog.map((entry) => (
                    <div key={entry.id}>
                      <div className="flex items-center gap-1.5 text-green-400">
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        <span>{entry.cmd}</span>
                      </div>
                      <p className="mt-1 pl-5 text-green-200/85">
                        {entry.output}
                      </p>
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>

                <form
                  onSubmit={handleTerminalSubmit}
                  className="flex items-center gap-2 border-t border-green-500/20 bg-[#08100B] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-xs"
                >
                  <span className="text-green-400">$</span>
                  <input
                    type="text"
                    value={cmdInput}
                    onChange={(event) => setCmdInput(event.target.value)}
                    placeholder="type 'help', 'ctf', 'writeups'..."
                    aria-label="Interactive terminal command input"
                    className="w-full bg-transparent text-green-200 placeholder-green-500/50 focus:outline-none"
                  />
                </form>
              </motion.div>
            </div>

            {/* Static Metrics Strip */}
            <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-4 dark:border-green-500/25 dark:bg-green-500/15">
              {METRICS.map((metric) => (
                <div
                  key={metric.id}
                  className="bg-white/92 p-5 backdrop-blur-xs dark:bg-black/88"
                >
                  <p className="font-['Geist_Mono',ui-monospace,monospace] text-2xl font-semibold tracking-tight text-green-700 tabular-nums dark:text-green-400">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <hr className="border-zinc-200 dark:border-green-500/15" />

          <KillChainMoment
            onReadFullReport={() => handleSelectItem(WRITEUPS[0])}
          />

          <hr className="border-zinc-200 dark:border-green-500/15" />

          <WorkAndWriteups onSelectItem={handleSelectItem} />

          <hr className="border-zinc-200 dark:border-green-500/15" />

          <ExperienceAndContact />
        </main>

        <footer className="relative z-10 border-t border-zinc-200 bg-white/85 py-8 backdrop-blur-xs dark:border-green-500/15 dark:bg-black/85">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-600 sm:flex-row sm:px-8 dark:text-zinc-400">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-green-700 dark:text-green-400" />
              {`${PROFILE.name} · ${PROFILE.location}`}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setBooting(true)}
                className="pressable inline-flex items-center gap-1.5 rounded-full border border-green-700/25 bg-green-50 px-3 py-1 text-[11px] text-green-800 hover:border-green-700/50 dark:border-green-500/25 dark:bg-green-500/5 dark:text-green-300 dark:hover:border-green-400/50 dark:hover:bg-green-500/15"
              >
                <RotateCcw className="h-3 w-3" />
                Replay Boot
              </button>
              <span className="tabular-nums text-zinc-500">
                Ctrl+K to jump · 2026
              </span>
            </div>
          </div>
        </footer>

        <HackerBootScreen isOpen={booting} onComplete={handleBootComplete} />

        <DetailDrawer
          item={activeItem}
          isDark={isDark}
          onClose={handleCloseDrawer}
        />

        <CommandPalette
          isOpen={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onNavigateSection={handleNavClick}
          onOpenItem={handleSelectItem}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      </div>
    </MotionConfig>
  );
}