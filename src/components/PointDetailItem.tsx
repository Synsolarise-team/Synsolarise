import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';

interface PointDetailItemProps {
  label: ReactNode;
  detailText: string;
  tone?: 'emerald' | 'blue';
  surface?: 'light' | 'darkPanel';
  leadingIcon?: ReactNode;
  compact?: boolean;
  actionButtonLabel?: string;
}

export function PointDetailItem({
  label,
  detailText,
  tone = 'emerald',
  surface = 'light',
  leadingIcon,
  compact = false,
}: PointDetailItemProps) {
  const [expanded, setExpanded] = useState(false);

  const isDarkPanel = surface === 'darkPanel';
  const isEmerald = tone === 'emerald';

  return (
    <li className={compact ? 'py-0.5' : 'py-1'}>
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className={`interactive-tile-lift group w-full text-left flex items-center justify-between gap-2.5 px-3 py-2 min-h-[42px] rounded-xl border cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
          isDarkPanel
            ? expanded
              ? 'bg-gradient-to-r from-[#091E42] to-[#0B2A4A] border-emerald-400/55 text-white focus-visible:ring-amber-400 shadow-sm'
              : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-sky-400/40 text-slate-200 focus-visible:ring-amber-400'
            : expanded
            ? isEmerald
              ? 'bg-gradient-to-r from-emerald-50/90 to-sky-50/75 dark:from-[#0B1B33] dark:to-[#09273D] border-emerald-700/40 dark:border-emerald-400/45 focus-visible:ring-[#0052CC] dark:focus-visible:ring-sky-400 shadow-xs'
              : 'bg-gradient-to-r from-blue-50/90 to-emerald-50/70 dark:from-[#0B1B33] dark:to-[#0C2548] border-[#0052CC]/40 dark:border-sky-400/45 focus-visible:ring-[#0052CC] dark:focus-visible:ring-sky-400 shadow-xs'
            : 'bg-gradient-to-br from-white to-slate-50/90 dark:from-[#0B1B33]/85 dark:to-[#08162B]/85 border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC]/50 dark:hover:border-sky-400/50 focus-visible:ring-[#0052CC] dark:focus-visible:ring-sky-400'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {leadingIcon}
          <span
            className={`${expanded ? 'leading-snug' : 'truncate leading-snug'} ${
              isDarkPanel
                ? 'text-xs sm:text-sm text-slate-100'
                : compact
                ? 'text-xs text-slate-700 dark:text-slate-200'
                : 'text-xs sm:text-sm text-slate-800 dark:text-slate-200'
            }`}
          >
            {label}
          </span>
        </span>

        <span
          aria-hidden="true"
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 transition-transform duration-180 group-hover:scale-110 ${
            isDarkPanel
              ? expanded
                ? 'text-emerald-300'
                : 'text-sky-300/85 group-hover:text-emerald-300'
              : expanded
              ? isEmerald
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-[#0052CC] dark:text-sky-300'
              : 'text-slate-500 dark:text-slate-400 group-hover:text-[#0052CC] dark:group-hover:text-sky-300'
          }`}
        >
          {expanded ? (
            <Minus className="w-3.5 h-3.5" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
        </span>
      </button>

      {expanded && (
        <div
          className={`mt-1.5 ml-3 rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${
            isDarkPanel
              ? 'bg-[#091E42] border-emerald-400/35 text-slate-200'
              : isEmerald
              ? 'bg-emerald-50/75 dark:bg-[#0B1B33] border-emerald-700/25 dark:border-emerald-400/30 text-slate-700 dark:text-slate-200'
              : 'bg-blue-50/75 dark:bg-[#0B1B33] border-[#0052CC]/25 dark:border-sky-400/30 text-slate-700 dark:text-slate-200'
          }`}
        >
          {detailText}
        </div>
      )}
    </li>
  );
}

interface CompactTouchLineProps {
  text: string;
  labelPrefix?: string;
  tone?: 'emerald' | 'blue';
  className?: string;
}

export function CompactTouchLine({
  text,
  labelPrefix,
  tone = 'emerald',
  className = '',
}: CompactTouchLineProps) {
  const [expanded, setExpanded] = useState(false);
  const isEmerald = tone === 'emerald';

  return (
    <button
      type="button"
      onClick={() => setExpanded((prev) => !prev)}
      aria-expanded={expanded}
      className={`interactive-tile-lift group w-full text-left rounded-xl px-3.5 py-2.5 min-h-[44px] border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] dark:focus-visible:ring-sky-400 ${
        expanded
          ? isEmerald
            ? 'bg-gradient-to-r from-emerald-50/90 to-sky-50/65 dark:from-[#0B1B33] dark:to-[#09273D] border-emerald-700/40 dark:border-emerald-400/45'
            : 'bg-gradient-to-r from-blue-50/90 to-emerald-50/65 dark:from-[#0B1B33] dark:to-[#0C2548] border-[#0052CC]/35 dark:border-sky-400/45'
          : 'bg-gradient-to-br from-white/95 to-slate-50/90 dark:from-[#0B1B33]/85 dark:to-[#08162B]/85 border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC]/45 dark:hover:border-sky-400/45'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          {labelPrefix && (
            <span
              className={`block text-xs font-semibold mb-0.5 ${
                isEmerald
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : 'text-[#0052CC] dark:text-sky-300'
              }`}
            >
              {labelPrefix}
            </span>
          )}
          <p
            className={`text-xs sm:text-sm text-slate-700 dark:text-slate-300 ${
              expanded ? 'leading-relaxed' : 'truncate leading-snug'
            }`}
          >
            {text}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-500 group-hover:text-[#0052CC] dark:group-hover:text-sky-300 group-hover:scale-110 transition-transform duration-180 shrink-0 mt-0.5"
        >
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </span>
      </div>
    </button>
  );
}
