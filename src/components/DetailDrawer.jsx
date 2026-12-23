import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useDragControls,
  useReducedMotion,
  animate,
} from 'motion/react';
import {
  X,
  Copy,
  Check,
  Download,
  Link2,
  ArrowUpRight,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import {
  parseMarkdownBlocks,
  tokenizeInline,
  downloadMarkdownFile,
} from '../utils/markdown';

const EASE_OUT = [0.23, 1, 0.32, 1];
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 480;

function InlineTokens({ text, isDark }) {
  const tokens = useMemo(() => tokenizeInline(text), [text]);
  return tokens.map((token, idx) => {
    const key = `${token.kind}-${idx}-${token.value.slice(0, 8)}`;
    if (token.kind === 'code') {
      return (
        <code key={key} className="inline-code">
          {token.value}
        </code>
      );
    }
    if (token.kind === 'bold') {
      return (
        <strong
          key={key}
          className={`font-semibold ${isDark ? 'text-zinc-100' : 'text-zinc-950'}`}
        >
          {token.value}
        </strong>
      );
    }
    if (token.kind === 'italic') {
      return (
        <em
          key={key}
          className={`italic ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}
        >
          {token.value}
        </em>
      );
    }
    return <span key={key}>{token.value}</span>;
  });
}

function CodeBlock({ lang, content, isDark }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [content]);

  return (
    <div
      className={`my-4 overflow-hidden rounded-xl border ${
        isDark
          ? 'border-green-500/20 bg-[#06080A]'
          : 'border-green-800/15 bg-[#F1F6F3]'
      }`}
    >
      <div
        className={`flex items-center justify-between border-b px-3.5 py-2 font-['Geist_Mono',ui-monospace,monospace] text-[11px] ${
          isDark
            ? 'border-white/10 bg-[#0A0F0C] text-zinc-400'
            : 'border-green-900/10 bg-[#E6EFE9] text-zinc-600'
        }`}
      >
        <span>{lang}</span>
        <button
          type="button"
          onClick={handleCopy}
          className={`pressable inline-flex items-center gap-1.5 font-medium ${
            isDark
              ? 'text-green-400 hover:text-green-300'
              : 'text-green-800 hover:text-green-950'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="copied"
                initial={{ opacity: 0, scale: 0.94, filter: 'blur(2px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.94, filter: 'blur(2px)' }}
                transition={{ duration: 0.14, ease: EASE_OUT }}
                className="inline-flex items-center gap-1.5"
              >
                <Check className="h-3.5 w-3.5" />
                Copied
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0, scale: 0.94, filter: 'blur(2px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.94, filter: 'blur(2px)' }}
                transition={{ duration: 0.14, ease: EASE_OUT }}
                className="inline-flex items-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
      <pre
        className={`overflow-x-auto p-3.5 font-['Geist_Mono',ui-monospace,monospace] text-xs leading-relaxed ${
          isDark ? 'text-green-200' : 'text-green-950'
        }`}
      >
        <code>{content}</code>
      </pre>
    </div>
  );
}

function ProofImage({ src, alt, rawSrc, isDark }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`my-4 rounded-xl border border-dashed p-4 font-['Geist_Mono',ui-monospace,monospace] text-xs ${
          isDark
            ? 'border-white/15 bg-[#06080A] text-zinc-400'
            : 'border-green-900/20 bg-[#F1F6F3] text-zinc-600'
        }`}
      >
        <p className={isDark ? 'text-zinc-300' : 'text-zinc-900'}>{alt}</p>
        <p className="mt-1 text-[11px] text-zinc-500">
          Host asset at{' '}
          <code className={isDark ? 'text-green-400' : 'text-green-800'}>
            {`public/${rawSrc.replace(/^\.\//, '')}`}
          </code>
        </p>
      </div>
    );
  }

  return (
    <figure
      className={`my-4 overflow-hidden rounded-xl border ${
        isDark
          ? 'border-white/10 bg-[#06080A]'
          : 'border-green-900/15 bg-[#F1F6F3]'
      }`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-auto w-full object-cover"
      />
    </figure>
  );
}

export default function DetailDrawer({ item, isDark, onClose }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const linkTimerRef = useRef(null);
  const dragControls = useDragControls();
  const shouldReduceMotion = useReducedMotion();

  // Single source of truth for 1:1 drag tracking and linked backdrop fade
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, 360], [1, 0]);

  useEffect(() => {
    if (item) {
      y.set(0);
    }
  }, [item, y]);

  // Lock background page scroll while the detail sheet is open
  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [item]);

  useEffect(() => {
    return () => {
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!item) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  const markdownBlocks = useMemo(() => {
    if (!item || item.type !== 'writeup') return [];
    return parseMarkdownBlocks(item.markdown);
  }, [item]);

  const handleCopyPermalink = useCallback(async () => {
    if (!item) return;
    const url = `${window.location.origin}${window.location.pathname}?writeup=${item.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
      linkTimerRef.current = setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  }, [item]);

  const handleDragEnd = useCallback(
    (_event, info) => {
      if (
        info.offset.y > DISMISS_DISTANCE ||
        info.velocity.y > DISMISS_VELOCITY
      ) {
        onClose();
        return;
      }

      if (shouldReduceMotion) {
        animate(y, 0, { duration: 0.16, ease: EASE_OUT });
      } else {
        animate(y, 0, {
          type: 'spring',
          duration: 0.45,
          bounce: 0.18,
          velocity: info.velocity.y,
        });
      }
    },
    [onClose, shouldReduceMotion, y]
  );

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="drawer-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
        >
          {/* Adaptive Backdrop derived 1:1 from drag progress */}
          <motion.div
            key="drawer-backdrop"
            aria-hidden="true"
            style={{ opacity: backdropOpacity }}
            className={`pointer-events-none fixed inset-0 backdrop-blur-xs ${
              isDark ? 'bg-black/80' : 'bg-zinc-950/30'
            }`}
          />

          <motion.div
            key={`drawer-panel-${item.id}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.14, bottom: 0.5 }}
            dragMomentum={false}
            onDragEnd={handleDragEnd}
            style={{ y }}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 40, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0.15 } }
                : {
                    opacity: 0,
                    y: 180,
                    scale: 0.97,
                    transition: { duration: 0.2, ease: EASE_OUT },
                  }
            }
            transition={{ duration: 0.28, ease: EASE_OUT }}
            onClick={(event) => event.stopPropagation()}
            className={`relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border sm:rounded-2xl ${
              isDark
                ? 'border-green-500/30 bg-[#090D11] text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)]'
                : 'border-green-800/20 bg-[#FBFCFB] text-zinc-900 shadow-[0_24px_80px_rgba(15,40,25,0.18)]'
            }`}
          >
            {/* Dedicated Drag Handle + Header */}
            <div
              onPointerDown={(event) => dragControls.start(event)}
              style={{ touchAction: 'none' }}
              className={`cursor-grab border-b px-6 pt-3 pb-5 active:cursor-grabbing ${
                isDark
                  ? 'border-white/10 bg-[#0B1015]'
                  : 'border-green-900/10 bg-[#EFF5F1]'
              }`}
            >
              <div
                className={`mx-auto mb-3.5 h-1 w-10 rounded-full ${
                  isDark ? 'bg-white/20' : 'bg-green-900/20'
                }`}
              />

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div
                    className={`flex flex-wrap items-center gap-2 font-['Geist_Mono',ui-monospace,monospace] text-[11px] tabular-nums ${
                      isDark ? 'text-zinc-400' : 'text-zinc-600'
                    }`}
                  >
                    {item.type === 'writeup' ? (
                      <ShieldAlert
                        className={`h-3.5 w-3.5 ${
                          isDark ? 'text-green-400' : 'text-green-700'
                        }`}
                      />
                    ) : (
                      <Terminal
                        className={`h-3.5 w-3.5 ${
                          isDark ? 'text-green-400' : 'text-green-700'
                        }`}
                      />
                    )}
                    <span
                      className={`font-medium ${
                        isDark ? 'text-green-400' : 'text-green-800'
                      }`}
                    >
                      {item.path}
                    </span>
                    <span>·</span>
                    <span>
                      {item.type === 'writeup' ? item.date : item.period}
                    </span>
                    {item.severity && (
                      <>
                        <span>·</span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] ${
                            isDark
                              ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                              : 'border-amber-700/25 bg-amber-50 text-amber-900'
                          }`}
                        >
                          {item.severity}
                        </span>
                      </>
                    )}
                  </div>

                  <h2
                    id="drawer-title"
                    className={`mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl ${
                      isDark ? 'text-zinc-50' : 'text-zinc-950'
                    }`}
                  >
                    {item.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  onPointerDown={(event) => event.stopPropagation()}
                  aria-label="Close detail sheet"
                  className={`pressable shrink-0 rounded-full border p-2 ${
                    isDark
                      ? 'border-white/10 text-zinc-400 hover:border-green-500/40 hover:text-green-300'
                      : 'border-green-900/15 bg-white/80 text-zinc-600 hover:border-green-700/50 hover:text-green-800'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Reader Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {item.type === 'writeup' ? (
                <article className="writeup-prose">
                  {markdownBlocks.map((block, idx) => {
                    const key = `${item.id}-blk-${idx}-${block.type}`;
                    if (block.type === 'h1') {
                      return (
                        <h1 key={key}>
                          <InlineTokens text={block.text} isDark={isDark} />
                        </h1>
                      );
                    }
                    if (block.type === 'h2') {
                      return (
                        <h2 key={key}>
                          <InlineTokens text={block.text} isDark={isDark} />
                        </h2>
                      );
                    }
                    if (block.type === 'p') {
                      return (
                        <p key={key}>
                          <InlineTokens text={block.text} isDark={isDark} />
                        </p>
                      );
                    }
                    if (block.type === 'ul') {
                      return (
                        <ul key={key}>
                          {block.items.map((li, liIdx) => (
                            <li key={`${key}-li-${liIdx}`}>
                              <InlineTokens text={li} isDark={isDark} />
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    if (block.type === 'ol') {
                      return (
                        <ol key={key}>
                          {block.items.map((li, liIdx) => (
                            <li key={`${key}-li-${liIdx}`}>
                              <InlineTokens text={li} isDark={isDark} />
                            </li>
                          ))}
                        </ol>
                      );
                    }
                    if (block.type === 'hr') {
                      return <hr key={key} />;
                    }
                    if (block.type === 'code') {
                      return (
                        <CodeBlock
                          key={key}
                          lang={block.lang}
                          content={block.content}
                          isDark={isDark}
                        />
                      );
                    }
                    if (block.type === 'image') {
                      return (
                        <ProofImage
                          key={`${key}-${block.src}`}
                          src={block.src}
                          alt={block.alt}
                          rawSrc={block.rawSrc}
                          isDark={isDark}
                        />
                      );
                    }
                    return null;
                  })}
                </article>
              ) : (
                <div>
                  <p
                    className={`text-sm leading-relaxed ${
                      isDark ? 'text-zinc-300' : 'text-zinc-700'
                    }`}
                  >
                    {item.summary}
                  </p>
                  <ul
                    className={`mt-5 space-y-3 border-t pt-5 text-sm leading-relaxed ${
                      isDark
                        ? 'border-white/10 text-zinc-400'
                        : 'border-green-900/10 text-zinc-700'
                    }`}
                  >
                    {item.details.map((point) => (
                      <li key={point} className="flex gap-3">
                        <span
                          className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                            isDark ? 'bg-green-400' : 'bg-green-700'
                          }`}
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {item.stack.map((tech) => (
                      <span
                        key={`${item.id}-${tech}`}
                        className={`skill-tile rounded border px-2.5 py-1 font-['Geist_Mono',ui-monospace,monospace] text-xs ${
                          isDark
                            ? 'border-white/10 bg-white/[0.03] text-zinc-300'
                            : 'border-green-900/15 bg-[#F1F6F3] text-zinc-800'
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4 ${
                isDark
                  ? 'border-white/10 bg-[#0B1015]'
                  : 'border-green-900/10 bg-[#EFF5F1]'
              }`}
            >
              {item.type === 'writeup' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPermalink}
                      className={`pressable inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium ${
                        isDark
                          ? 'border-white/10 text-zinc-200 hover:border-green-500/40'
                          : 'border-green-900/15 bg-white text-zinc-800 hover:border-green-700/50 hover:text-green-900'
                      }`}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copiedLink ? (
                          <motion.span
                            key="link-copied"
                            initial={{
                              opacity: 0,
                              scale: 0.94,
                              filter: 'blur(2px)',
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              filter: 'blur(0px)',
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.94,
                              filter: 'blur(2px)',
                            }}
                            transition={{ duration: 0.14, ease: EASE_OUT }}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Check
                              className={`h-3.5 w-3.5 ${
                                isDark ? 'text-green-400' : 'text-green-700'
                              }`}
                            />
                            Link Copied
                          </motion.span>
                        ) : (
                          <motion.span
                            key="link-copy"
                            initial={{
                              opacity: 0,
                              scale: 0.94,
                              filter: 'blur(2px)',
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              filter: 'blur(0px)',
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.94,
                              filter: 'blur(2px)',
                            }}
                            transition={{ duration: 0.14, ease: EASE_OUT }}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Link2
                              className={`h-3.5 w-3.5 ${
                                isDark ? 'text-zinc-400' : 'text-zinc-500'
                              }`}
                            />
                            Copy Link
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        downloadMarkdownFile(item.filename, item.markdown)
                      }
                      className={`pressable inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${
                        isDark
                          ? 'bg-green-400 text-black hover:bg-green-300'
                          : 'bg-green-700 text-white hover:bg-green-800'
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download .md
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className={`pressable rounded-full border px-4 py-2 text-xs font-medium ${
                      isDark
                        ? 'border-white/10 text-zinc-300 hover:border-white/25'
                        : 'border-green-900/15 bg-white text-zinc-700 hover:border-green-800/40'
                    }`}
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <span
                    className={`font-['Geist_Mono',ui-monospace,monospace] text-xs font-medium tabular-nums ${
                      isDark ? 'text-green-400' : 'text-green-800'
                    }`}
                  >
                    {item.metric}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className={`pressable rounded-full border px-4 py-2 text-xs font-medium ${
                        isDark
                          ? 'border-white/10 text-zinc-300 hover:border-white/25'
                          : 'border-green-900/15 bg-white text-zinc-700 hover:border-green-800/40'
                      }`}
                    >
                      Close
                    </button>
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`pressable group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
                        isDark
                          ? 'bg-green-400 text-black hover:bg-green-300'
                          : 'bg-green-700 text-white hover:bg-green-800'
                      }`}
                    >
                      View on GitHub
                      <ArrowUpRight className="hover-arrow h-3.5 w-3.5" />
                    </a>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}