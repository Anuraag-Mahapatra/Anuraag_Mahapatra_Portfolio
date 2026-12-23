import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Terminal,
  ShieldAlert,
  ArrowUpRight,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { PROJECTS, WRITEUPS } from '../data/portfolioData';

/**
 * Keyboard-triggered palette: 0ms open/close, zero animation.
 * Mounted conditionally by the parent wrapper so search query resets cleanly on close.
 */
function CommandPaletteDialog({
  onClose,
  onNavigateSection,
  onOpenItem,
  theme,
  onToggleTheme,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const items = useMemo(() => {
    const themeAction = {
      id: 'act-theme',
      label:
        theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      group: 'Preferences',
      badge: 'Theme',
      isTheme: true,
      action: onToggleTheme,
    };

    const sections = [
      {
        id: 'sec-overview',
        label: 'Jump to Overview & Terminal',
        group: 'Sections',
        action: () => onNavigateSection('overview'),
      },
      {
        id: 'sec-killchain',
        label: 'Jump to Exploit Kill-Chain',
        group: 'Sections',
        action: () => onNavigateSection('killchain'),
      },
      {
        id: 'sec-work',
        label: 'Jump to Selected Operations',
        group: 'Sections',
        action: () => onNavigateSection('work'),
      },
      {
        id: 'sec-writeups',
        label: 'Jump to Security Writeups',
        group: 'Sections',
        action: () => onNavigateSection('writeups'),
      },
      {
        id: 'sec-experience',
        label: 'Jump to Operation Logs',
        group: 'Sections',
        action: () => onNavigateSection('experience'),
      },
      {
        id: 'sec-contact',
        label: 'Jump to Contact',
        group: 'Sections',
        action: () => onNavigateSection('contact'),
      },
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

    const all = [themeAction, ...writeupEntries, ...projectEntries, ...sections];
    const clean = query.trim().toLowerCase();
    if (!clean) return all;

    return all.filter(
      (entry) =>
        entry.label.toLowerCase().includes(clean) ||
        entry.group.toLowerCase().includes(clean)
    );
  }, [query, theme, onToggleTheme, onNavigateSection, onOpenItem]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-24 backdrop-blur-xs dark:bg-black/75"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.2)] dark:border-green-500/30 dark:bg-[#090D11] dark:shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-white/10">
          <Search className="h-4 w-4 text-green-700 dark:text-green-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search writeups, projects, theme, or sections..."
            aria-label="Filter command palette"
            className="w-full bg-transparent font-['Geist_Mono',ui-monospace,monospace] text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder-zinc-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded border border-zinc-200 p-1 text-zinc-500 hover:text-zinc-900 dark:border-white/10 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <ul className="max-h-80 divide-y divide-zinc-100 overflow-y-auto p-1.5 dark:divide-white/5">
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
                    onClose();
                    entry.action();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-xs text-zinc-700 hover:bg-green-50 hover:text-green-900 dark:text-zinc-300 dark:hover:bg-green-500/10 dark:hover:text-green-200"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {entry.isTheme ? (
                      theme === 'dark' ? (
                        <Sun className="h-3.5 w-3.5 shrink-0 text-green-700 dark:text-green-400" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 shrink-0 text-green-700 dark:text-green-400" />
                      )
                    ) : entry.group === 'Writeups' ? (
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-green-700 dark:text-green-400" />
                    ) : (
                      <Terminal className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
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

export default function CommandPalette({ isOpen, ...props }) {
  if (!isOpen) return null;
  return <CommandPaletteDialog {...props} />;
}