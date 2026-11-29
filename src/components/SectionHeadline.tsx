import type { ReactNode } from 'react';

interface SectionHeadlineProps {
  kicker: string;
  children: ReactNode;
  tone?: 'light' | 'banner';
  compact?: boolean;
  className?: string;
}

export function SectionHeadline({
  kicker,
  children,
  tone = 'light',
  compact = false,
  className = '',
}: SectionHeadlineProps) {
  const isBanner = tone === 'banner';

  return (
    <div className={className}>
      {/* Clean Architectural Kicker Line */}
      <div className="inline-flex items-center gap-2.5 mb-2">
        <span
          aria-hidden="true"
          className={`w-6 h-[2px] rounded-full shrink-0 ${
            isBanner
              ? 'bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400'
              : 'bg-gradient-to-r from-amber-600 via-emerald-700 to-[#0052CC] dark:from-amber-400 dark:via-emerald-400 dark:to-sky-400'
          }`}
        />
        <p
          className={`font-mono text-[11px] font-semibold uppercase tracking-[0.15em] ${
            isBanner
              ? 'text-amber-300'
              : 'text-[#0052CC] dark:text-sky-300'
          }`}
        >
          {kicker}
        </p>
      </div>

      {/* Balanced Architectural Headline */}
      {compact ? (
        <h3
          className={`font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-[1.16] ${
            isBanner ? 'text-white' : 'text-[#091E42] dark:text-white'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {children}
        </h3>
      ) : (
        <h2
          className={`font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] leading-[1.12] ${
            isBanner ? 'text-white' : 'text-[#091E42] dark:text-white'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {children}
        </h2>
      )}
    </div>
  );
}
