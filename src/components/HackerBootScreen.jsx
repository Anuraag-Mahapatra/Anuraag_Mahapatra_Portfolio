import { useState, useEffect, useCallback, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useReducedMotion,
  animate,
} from 'motion/react';
import { Terminal, ChevronUp } from 'lucide-react';

const EASE_OUT = [0.23, 1, 0.32, 1];
const SWIPE_UP_DISTANCE = -95;
const SWIPE_UP_VELOCITY = -450;

const BOOT_LINES = [
  { id: 'b01', tag: 'KERN', text: 'Initializing Anuraag_Mahapatra_Portfolio v3.0 (Linux x86_64)' },
  { id: 'b02', tag: 'MOUNT', text: 'Mounting /dev/outr-sec -> /home/anuraag/sec [rw,noatime]' },
  { id: 'b03', tag: 'NET', text: 'eth0: link up 1000Mbps full-duplex :: TLS 1.3 cipher active' },
  { id: 'b04', tag: 'SCAN', text: 'exec: nmap -sC -sV --open 10.10.24.16 -p 22,80,3000,8080' },
  { id: 'b05', tag: 'OPEN', text: '3000/tcp open http Node.js Express (OWASP Juice Shop lab)' },
  { id: 'b06', tag: 'TOOL', text: 'Loading offensive suite: burpsuite, wireshark, sqlmap, ffuf, gobuster' },
  { id: 'b07', tag: 'CTF', text: 'Hydrating HackCTF 2026 Engine :: 60 challenges / 7,100 max pts' },
  { id: 'b08', tag: 'LAB', text: 'Linking sql-heist-sandbox <-> Arduino UNO SerialPort bridge' },
  { id: 'b09', tag: 'AUTH', text: 'Verifying PoC writeup: CWE-89 Login Bypass (P1 - Critical)' },
  { id: 'b10', tag: 'HASH', text: 'SHA-256 checksum verified :: 0 integrity violations' },
  { id: 'b11', tag: 'UI', text: 'Binding GPU compositor & interactive terminal shell' },
  { id: 'b12', tag: 'OK', text: 'ACCESS GRANTED // Welcome to anuraag@outr:~/sec' },
];

function BootOverlay({ onComplete }) {
  const [visibleCount, setVisibleCount] = useState(1);
  const scrollRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // 1:1 vertical drag tracking (swipe up to lift the boot shutter early)
  const y = useMotionValue(0);
  const overlayOpacity = useTransform(y, [-240, 0], [0.25, 1]);

  // Flood commands smoothly at 68ms per line (~0.8s flood + 0.28s settle)
  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= BOOT_LINES.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 68);

    return () => clearInterval(interval);
  }, []);

  // Auto-dismiss shortly after final ACCESS GRANTED line prints
  useEffect(() => {
    if (visibleCount < BOOT_LINES.length) return undefined;
    const timer = setTimeout(() => {
      onComplete();
    }, 300);
    return () => clearTimeout(timer);
  }, [visibleCount, onComplete]);

  // Keep command feed pinned to newest line
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visibleCount]);

  // Instant keyboard interrupt (ESC, Enter, Space)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.key === 'Escape' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        if (event.key === ' ') event.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onComplete]);

  const handleDragEnd = useCallback(
    (_event, info) => {
      if (
        info.offset.y < SWIPE_UP_DISTANCE ||
        info.velocity.y < SWIPE_UP_VELOCITY
      ) {
        onComplete();
        return;
      }

      if (shouldReduceMotion) {
        animate(y, 0, { duration: 0.16, ease: EASE_OUT });
      } else {
        animate(y, 0, {
          type: 'spring',
          duration: 0.4,
          bounce: 0.15,
          velocity: info.velocity.y,
        });
      }
    },
    [onComplete, shouldReduceMotion, y]
  );

  const progress = visibleCount / BOOT_LINES.length;
  const percent = Math.round(progress * 100);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Initializing portfolio terminal"
      drag="y"
      dragConstraints={{ bottom: 0 }}
      dragElastic={{ top: 0.45, bottom: 0.08 }}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      style={{ y, opacity: overlayOpacity, touchAction: 'none' }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={
        shouldReduceMotion
          ? { opacity: 0, pointerEvents: 'none', transition: { duration: 0.16 } }
          : {
              opacity: 0,
              y: -36,
              scale: 1.015,
              pointerEvents: 'none',
              transition: { duration: 0.28, ease: EASE_OUT },
            }
      }
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-5 text-green-400 select-none"
    >
      <div className="scanlines pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-green-500/35 bg-[#020503] shadow-[0_0_70px_rgba(34,197,94,0.14)]">
        {/* Terminal Top Bar */}
        <div className="flex items-center justify-between border-b border-green-500/25 bg-[#040A05] px-4 py-2.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px]">
          <div className="flex items-center gap-2 text-green-400">
            <Terminal className="h-3.5 w-3.5" />
            <span>BOOT_SEQ // anuraag@outr</span>
          </div>

          <button
            type="button"
            onClick={onComplete}
            onPointerDown={(event) => event.stopPropagation()}
            className="pressable rounded border border-green-500/35 bg-green-500/10 px-2.5 py-0.5 text-[11px] font-medium text-green-300 hover:bg-green-500/20 hover:text-green-200"
          >
            Skip [ESC]
          </button>
        </div>

        {/* Flooding Commands Stream */}
        <div
          ref={scrollRef}
          className="h-72 overflow-y-auto p-5 font-['Geist_Mono',ui-monospace,monospace] text-xs leading-relaxed sm:h-80"
        >
          {BOOT_LINES.slice(0, visibleCount).map((line, index) => {
            const isLast = index === BOOT_LINES.length - 1;
            return (
              <div
                key={line.id}
                className={`mb-1.5 flex items-start gap-2.5 ${
                  isLast ? 'font-semibold text-green-300' : 'text-green-400/90'
                }`}
              >
                <span className="shrink-0 text-green-500/75 tabular-nums">
                  {`[${String(index + 1).padStart(2, '0')}]`}
                </span>
                <span className="shrink-0 rounded border border-green-500/30 bg-green-500/10 px-1.5 text-[10px] text-green-300">
                  {line.tag}
                </span>
                <span className="break-words">{line.text}</span>
              </div>
            );
          })}

          {visibleCount < BOOT_LINES.length && (
            <div className="mt-2 inline-flex items-center gap-1.5 text-green-400">
              <span>$</span>
              <span className="inline-block h-3.5 w-2 animate-pulse bg-green-400" />
            </div>
          )}
        </div>

        {/* Compositor-Only scaleX Progress Footer */}
        <div className="border-t border-green-500/20 bg-[#040A05] px-5 py-3.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px]">
          <div className="flex items-center justify-between text-green-400/80 tabular-nums">
            <span>
              {visibleCount >= BOOT_LINES.length
                ? 'SHELL READY — LAUNCHING INTERFACE'
                : 'DECRYPTING MODULES & WRITEUPS...'}
            </span>
            <span className="font-semibold text-green-300">{`${percent}%`}</span>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-green-950">
            <div
              style={{ transform: `scaleX(${progress})` }}
              className="h-full w-full origin-left rounded-full bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.8)] transition-transform duration-150 ease-out"
            />
          </div>
        </div>
      </div>

      {/* Swipe-Up Affordance */}
      <div className="relative z-10 mt-6 flex items-center gap-1.5 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-green-500/70">
        <ChevronUp className="h-3.5 w-3.5" />
        <span>Swipe up or press ESC to enter immediately</span>
      </div>
    </motion.div>
  );
}

export default function HackerBootScreen({ isOpen, onComplete }) {
  return (
    <AnimatePresence>
      {isOpen && <BootOverlay key="hacker-boot" onComplete={onComplete} />}
    </AnimatePresence>
  );
}