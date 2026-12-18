import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Terminal, ShieldAlert, ArrowUpRight, X } from 'lucide-react';
import { PROJECTS, WRITEUPS } from '../data/portfolioData';

/**
 * Keyboard-triggered palette: 0ms open/close, ZERO animation.
 * High-frequency keyboard actions feel instant when never delayed.
 */
export default function CommandPalette({
  isOpen,
  onClose,
  onNavigateSection,
  onOpenItem,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    inputRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const items = useMemo(() => {
    const sections = [
      { id: 'sec-overview', label: 'Jump to Overview & Terminal', group: 'Sections', action: () => onNavigateSection('overview') },
      { id: 'sec-killchain', label: 'Jump to Exploit Kill-Chain', group: 'Sections', action: () => onNavigateSection('killchain') },
      { id: 'sec-work', label: 'Jump to Selected Operations', group: 'Sections', action: () => onNavigateSection('work') },
      { id: 'sec-writeups', label: 'Jump to Security Writeups', group: 'Sections', action: () => onNavigateSection('writeups') },
      { id: 'sec-experience', label: 'Jump to Operation Logs', group: 'Sections', action: () => onNavigateSection('experience') },
      { id: 'sec-contact', label: 'Jump to Contact', group: 'Sections', action: () => onNavigateSection('contact') },
    ];

    const writeupEntries = WRITEUPS.map((w) => ({
      id: `w-${w.id}`,
      label: w.title,
      group: 'Writeups',
      badge: w.severity,
      action: () => onOpenItem(w),
    }));

    const projectEntries = PROJECTS.map((p) => ({
      id: `p-${p.id}`,
      label: p.title,
      group: 'Projects',
      badge: p.category,
      action: () => onOpenItem(p),
    }));

    const all = [...writeupEntries, ...projectEntries, ...sections];
    const clean = query.trim().toLowerCase();
    if (!clean) return all;

    return all.filter(
      (entry) =>
        entry.label.toLowerCase().includes(clean) ||
        entry.group.toLowerCase().includes(clean)
    );
  }, [query, onNavigateSection, onOpenItem]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-24 backdrop-blur-xs"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-500/30 bg-[#090D11] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-emerald-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search writeups, projects, or sections..."
            aria-label="Filter command palette"
            className="w-full bg-transparent font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded border border-white/10 p-1 text-zinc-400 hover:text-zinc-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <ul className="max-h-80 divide-y divide-white/5 overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <li className="px-4 py-8 text-center font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-500">
              No matching commands or artifacts.
            </li>
          ) : (
            items.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    onClose();
                    entry.action();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-xs text-zinc-300 hover:bg-emerald-500/10 hover:text-emerald-200"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {entry.group === 'Writeups' ? (
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Terminal className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    )}
                    <span className="truncate">{entry.label}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 font-['Geist_Mono',ui-monospace,monospace] text-[10px] text-zinc-500">
                    {entry.badge || entry.group}
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}