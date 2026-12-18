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

function InlineTokens({ text }) {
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
        <strong key={key} className="font-semibold text-zinc-100">
          {token.value}
        </strong>
      );
    }
    if (token.kind === 'italic') {
      return (
        <em key={key} className="italic text-zinc-200">
          {token.value}
        </em>
      );
    }
    return <span key={key}>{token.value}</span>;
  });
}

function CodeBlock({ lang, content }) {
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
    <div className="my-4 overflow-hidden rounded-xl border border-emerald-500/20 bg-[#06080A]">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-400">
        <span>{lang}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="pressable inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-['Geist_Mono',ui-monospace,monospace] text-xs leading-relaxed text-emerald-200">
        <code>{content}</code>
      </pre>
    </div>
  );
}

function ProofImage({ src, alt, rawSrc }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="my-4 rounded-xl border border-dashed border-white/15 bg-[#06080A] p-4 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-400">
        <p className="text-zinc-300">{alt}</p>
        <p className="mt-1 text-[11px] text-zinc-500">
          Host asset at <code className="text-emerald-400">public/{rawSrc.replace(/^\.\//, '')}</code>
        </p>
      </div>
    );
  }

  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-white/10 bg-[#06080A]">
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

export default function DetailDrawer({ item, onClose }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const linkTimerRef = useRef(null);
  const dragControls = useDragControls();
  const shouldReduceMotion = useReducedMotion();

  // Single source of truth for 1:1 tracking and linked backdrop opacity
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, 360], [1, 0]);

  useEffect(() => {
    if (item) {
      y.set(0);
    }
  }, [item, y]);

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
      if (info.offset.y > DISMISS_DISTANCE || info.velocity.y > DISMISS_VELOCITY) {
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
          key="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-xs sm:items-center sm:p-6"
        >
          <motion.div
            key="drawer-dimmer"
            aria-hidden="true"
            style={{ opacity: backdropOpacity }}
            className="pointer-events-none fixed inset-0"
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
                : { opacity: 0, y: 40, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0.15 } }
                : {
                    opacity: 0,
                    y: 48,
                    scale: 0.98,
                    transition: { duration: 0.18, ease: EASE_OUT },
                  }
            }
            transition={{ duration: 0.28, ease: EASE_OUT }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-emerald-500/30 bg-[#090D11] shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-2xl"
          >
            {/* Dedicated Drag Handle + Header (touch-action: none so vertical drag tracks 1:1) */}
            <div
              onPointerDown={(event) => dragControls.start(event)}
              style={{ touchAction: 'none' }}
              className="cursor-grab border-b border-white/10 bg-[#0B1015] px-6 pt-3 pb-5 active:cursor-grabbing"
            >
              <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-white/20" />

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-['Geist_Mono',ui-monospace,monospace] text-[11px] text-zinc-400 tabular-nums">
                    {item.type === 'writeup' ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                    <span className="text-emerald-400">{item.path}</span>
                    <span>·</span>
                    <span>{item.type === 'writeup' ? item.date : item.period}</span>
                    {item.severity && (
                      <>
                        <span>·</span>
                        <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300">
                          {item.severity}
                        </span>
                      </>
                    )}
                  </div>

                  <h2
                    id="drawer-title"
                    className="mt-2 text-xl font-semibold tracking-[-0.025em] text-zinc-50 sm:text-2xl"
                  >
                    {item.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  onPointerDown={(event) => event.stopPropagation()}
                  aria-label="Close detail sheet"
                  className="pressable shrink-0 rounded-full border border-white/10 p-2 text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body — isolated from drag listener so reading never fights touch gestures */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {item.type === 'writeup' ? (
                <article className="writeup-prose">
                  {markdownBlocks.map((block, idx) => {
                    const key = `${item.id}-blk-${idx}-${block.type}`;
                    if (block.type === 'h1') {
                      return (
                        <h1 key={key}>
                          <InlineTokens text={block.text} />
                        </h1>
                      );
                    }
                    if (block.type === 'h2') {
                      return (
                        <h2 key={key}>
                          <InlineTokens text={block.text} />
                        </h2>
                      );
                    }
                    if (block.type === 'p') {
                      return (
                        <p key={key}>
                          <InlineTokens text={block.text} />
                        </p>
                      );
                    }
                    if (block.type === 'ul') {
                      return (
                        <ul key={key}>
                          {block.items.map((li, liIdx) => (
                            <li key={`${key}-li-${liIdx}`}>
                              <InlineTokens text={li} />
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
                              <InlineTokens text={li} />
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
                        />
                      );
                    }
                    if (block.type === 'image') {
                      return (
                        <ProofImage
                          key={key}
                          src={block.src}
                          alt={block.alt}
                          rawSrc={block.rawSrc}
                        />
                      );
                    }
                    return null;
                  })}
                </article>
              ) : (
                <div>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {item.summary}
                  </p>
                  <ul className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm leading-relaxed text-zinc-400">
                    {item.details.map((point) => (
                      <li key={point} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {item.stack.map((tech) => (
                      <span
                        key={`${item.id}-${tech}`}
                        className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B1015] px-6 py-4">
              {item.type === 'writeup' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPermalink}
                      className="pressable inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-emerald-500/40"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Link Copied
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5 text-zinc-400" />
                          Copy Link
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        downloadMarkdownFile(item.filename, item.markdown)
                      }
                      className="pressable inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download .md
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="pressable rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:border-white/25"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <span className="font-['Geist_Mono',ui-monospace,monospace] text-xs text-emerald-400 tabular-nums">
                    {item.metric}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="pressable rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:border-white/25"
                    >
                      Close
                    </button>
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pressable inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-300"
                    >
                      View on GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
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