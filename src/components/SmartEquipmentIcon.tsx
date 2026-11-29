import type { SVGProps } from 'react';

export type SmartIconKind =
  | 'inverter'
  | 'battery'
  | 'hv-battery'
  | 'breaker'
  | 'isolator'
  | 'spd'
  | 'distribution'
  | 'meter'
  | 'ct'
  | 'changeover'
  | 'cable'
  | 'connector'
  | 'earthing'
  | 'lightning'
  | 'mounting'
  | 'safety'
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'ongrid'
  | 'zero-export'
  | 'commissioning';

export function resolveAccessoryIconKind(id: string): SmartIconKind {
  switch (id) {
    case 'ac-circuit-breakers':
    case 'dc-circuit-breakers':
    case 'mcb-and-mccb':
      return 'breaker';
    case 'dc-isolators':
      return 'isolator';
    case 'surge-protection-devices':
      return 'spd';
    case 'ac-dc-distribution-boxes':
      return 'distribution';
    case 'smart-meters':
      return 'meter';
    case 'ct-sensors':
      return 'ct';
    case 'changeover-switches':
    case 'bypass-switches':
      return 'changeover';
    case 'ac-and-dc-cables':
      return 'cable';
    case 'solar-connectors':
      return 'connector';
    case 'earthing-systems':
      return 'earthing';
    case 'lightning-protection':
      return 'lightning';
    case 'solar-mounting-structures':
      return 'mounting';
    case 'battery-protection-accessories':
      return 'battery';
    case 'fire-safety-equipment':
    case 'electrical-safety-equipment':
    default:
      return 'safety';
  }
}

export function resolveServiceIconKind(id: string): SmartIconKind {
  switch (id) {
    case 'residential-solar':
      return 'residential';
    case 'commercial-solar':
      return 'commercial';
    case 'industrial-solar':
      return 'industrial';
    case 'on-grid-solar':
      return 'ongrid';
    case 'zero-export-solutions':
      return 'zero-export';
    case 'hybrid-solar-systems':
      return 'inverter';
    case 'high-voltage-battery':
      return 'hv-battery';
    case 'changeover-bypass':
      return 'changeover';
    case 'inverter-commissioning':
    default:
      return 'commissioning';
  }
}

interface SmartEquipmentIconProps extends SVGProps<SVGSVGElement> {
  kind: SmartIconKind;
}

export function SmartEquipmentIcon({
  kind,
  className = 'w-5 h-5',
  ...props
}: SmartEquipmentIconProps) {
  switch (kind) {
    case 'inverter':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="4" y="2.5" width="16" height="19" rx="2" />
          <rect x="7" y="5.5" width="10" height="5" rx="1" />
          <path d="M7.5 14.5c1-1.5 2-1.5 3 0s2 1.5 3 0 2-1.5 3 0" />
          <path d="M8 18.5h3" />
          <path d="M14 18.5h2" />
          <circle cx="15" cy="8" r="0.6" fill="currentColor" />
        </svg>
      );

    case 'battery':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="5" y="5" width="14" height="16.5" rx="2" />
          <path d="M8.5 5V3h2v2" />
          <path d="M13.5 5V3h2v2" />
          <path d="M12.6 9.5l-2.4 3.5h3.2l-2 3.5" />
          <path d="M8 18.5h8" />
        </svg>
      );

    case 'hv-battery':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="4" y="3" width="16" height="4.5" rx="1" />
          <rect x="4" y="9.75" width="16" height="4.5" rx="1" />
          <rect x="4" y="16.5" width="16" height="4.5" rx="1" />
          <circle cx="7.5" cy="5.25" r="0.6" fill="currentColor" />
          <circle cx="7.5" cy="12" r="0.6" fill="currentColor" />
          <circle cx="7.5" cy="18.75" r="0.6" fill="currentColor" />
          <path d="M15 5.25h2.5M15 12h2.5M15 18.75h2.5" />
        </svg>
      );

    case 'breaker':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="4" y="3" width="7.5" height="18" rx="1.2" />
          <rect x="12.5" y="3" width="7.5" height="18" rx="1.2" />
          <path d="M6.5 11.5h11v3h-11z" fill="currentColor" fillOpacity="0.18" />
          <path d="M7.75 7v1.5M16.25 7v1.5" />
          <path d="M7.75 16.5v1.5M16.25 16.5v1.5" />
        </svg>
      );

    case 'isolator':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
          <circle cx="12" cy="12" r="5" />
          <path d="M9.5 14.5l5-5" strokeWidth="1.9" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );

    case 'spd':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="4" y="3.5" width="16" height="17" rx="1.8" />
          <path d="M13 7l-3.5 5h3.5l-2 5" />
          <path d="M7 18.5h10" />
          <circle cx="7.5" cy="7" r="0.7" fill="currentColor" />
          <circle cx="16.5" cy="7" r="0.7" fill="currentColor" />
        </svg>
      );

    case 'distribution':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="3.5" y="3" width="17" height="18" rx="2" />
          <path d="M6.5 8h4v3h-4zM13.5 8h4v3h-4z" />
          <path d="M6.5 14.5h11v3.5h-11z" />
          <path d="M10 14.5v3.5M14 14.5v3.5" />
        </svg>
      );

    case 'meter':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <rect x="7" y="6" width="10" height="5.5" rx="1" />
          <path d="M8.5 9h5" />
          <path d="M8 15.5h8" />
          <path d="M9.5 18.5h5" />
        </svg>
      );

    case 'ct':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="11" r="7" />
          <circle cx="12" cy="11" r="3" />
          <path d="M10 18v3M14 18v3" />
        </svg>
      );

    case 'changeover':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9.5h4M13 9.5h4" />
          <path d="M9 9.5L12 15l3-5.5" />
          <path d="M12 15v2.5" />
        </svg>
      );

    case 'cable':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M4 17c4 0 4-10 8-10s4 10 8 10" />
          <path d="M4 17h2M18 17h2" strokeWidth="1.9" />
          <circle cx="12" cy="7" r="1.2" fill="currentColor" />
        </svg>
      );

    case 'connector':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M3 12h4l2-3h4v6H9l-2-3" />
          <path d="M13 10.5h3M13 13.5h3" />
          <path d="M16 9h2.5l2.5 3-2.5 3H16z" />
        </svg>
      );

    case 'earthing':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 3v9" />
          <path d="M5 12h14" />
          <path d="M7.5 16h9" />
          <path d="M10 20h4" />
        </svg>
      );

    case 'lightning':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 2.5v19" />
          <path d="M9.5 6L12 2.5 14.5 6" />
          <path d="M7 10l5-3 5 3" />
          <path d="M8 21.5h8" />
        </svg>
      );

    case 'mounting':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M3 15L10 6h11l-7 9H3z" />
          <path d="M7.5 15v5M16.5 11v9" />
          <path d="M4 20h16" />
        </svg>
      );

    case 'safety':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 3l7 3v5c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V6l7-3z" />
          <path d="M12.5 8l-2.5 4h3l-1.5 4" />
        </svg>
      );

    case 'residential':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M3 11l9-7 9 7" />
          <path d="M5 10v10h14V10" />
          <path d="M9.5 20v-5h5v5" />
          <path d="M9 7.5h6" />
        </svg>
      );

    case 'commercial':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect x="4" y="4" width="16" height="17" rx="1.5" />
          <path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2" />
          <path d="M2 21h20" />
        </svg>
      );

    case 'industrial':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M3 20V10l6 3V10l6 3V5h6v15H3z" />
          <path d="M7 17h2M12 17h2M17 17h2" />
        </svg>
      );

    case 'ongrid':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 3v18" />
          <path d="M7 8h10M5 13h14" />
          <path d="M8 21l4-18 4 18" />
        </svg>
      );

    case 'zero-export':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9 12h6" />
          <path d="M12 7v2M12 15v2" />
        </svg>
      );

    case 'commissioning':
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="8" />
          <path d="M9 12l2 2 4-4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
        </svg>
      );
  }
}

interface OfficialBrandAsset {
  src: string;
  alt: string;
  darkBg?: boolean;
  emblemClassName?: string;
  markClassName?: string;
}

function getOfficialBrandAsset(brand: string): OfficialBrandAsset | null {
  const normalized = brand.toLowerCase();

  if (normalized.includes('goodwe')) {
    return {
      src: '/assets/logos/goodwe.png',
      alt: 'GoodWe official logo',
      emblemClassName: 'h-3.5 w-auto max-w-[42px]',
      markClassName: 'h-5 sm:h-6 w-auto max-w-[96px]',
    };
  }

  if (normalized.includes('solis')) {
    return {
      src: '/assets/logos/solis-official.png',
      alt: 'Solis official logo',
      emblemClassName: 'h-3.5 w-auto max-w-[40px]',
      markClassName: 'h-5 sm:h-6 w-auto max-w-[84px]',
    };
  }

  if (normalized.includes('inverex') || normalized.includes('nitrox')) {
    return {
      src: '/assets/logos/inverex-dark.png',
      alt: 'Inverex Nitrox official logo',
      darkBg: true,
      emblemClassName: 'h-3.5 w-auto max-w-[44px]',
      markClassName: 'h-5 sm:h-6 w-auto max-w-[98px]',
    };
  }

  if (normalized.includes('itel')) {
    return {
      src: '/assets/logos/itel.png',
      alt: 'Itel Energy official logo',
      emblemClassName: 'h-4 w-4',
      markClassName: 'h-6 w-6',
    };
  }

  if (normalized.includes('pylontech')) {
    return {
      src: '/assets/logos/pylontech.svg',
      alt: 'Pylontech official logo',
      emblemClassName: 'h-3 w-auto max-w-[48px]',
      markClassName: 'h-4 sm:h-5 w-auto max-w-[108px]',
    };
  }

  if (normalized.includes('zing')) {
    return {
      src: '/assets/logos/zing-pk.png',
      alt: 'Zing Solar official logo',
      emblemClassName: 'h-3.5 w-auto max-w-[36px]',
      markClassName: 'h-5 sm:h-6 w-auto max-w-[78px]',
    };
  }

  if (normalized.includes('knox')) {
    return {
      src: '/assets/logos/knox.png',
      alt: 'Knox Power official logo',
      emblemClassName: 'h-3.5 w-auto max-w-[40px]',
      markClassName: 'h-5 sm:h-6 w-auto max-w-[82px]',
    };
  }

  if (normalized.includes('coretech') || normalized.includes('core tech')) {
    return {
      src: '/assets/logos/coretech.png',
      alt: 'CoreTECH Solar official logo',
      darkBg: true,
      emblemClassName: 'h-3.5 w-auto max-w-[54px]',
      markClassName: 'h-5 sm:h-6 w-auto max-w-[116px]',
    };
  }

  if (normalized.includes('sungrow')) {
    return {
      src: '/assets/logos/sungrow.svg',
      alt: 'Sungrow official logo',
      emblemClassName: 'h-3 w-auto max-w-[56px]',
      markClassName: 'h-4 sm:h-5 w-auto max-w-[110px]',
    };
  }

  if (normalized.includes('dyness')) {
    return {
      src: '/assets/logos/dyness.png',
      alt: 'Dyness official logo',
      emblemClassName: 'h-3 w-auto max-w-[50px]',
      markClassName: 'h-4 sm:h-5 w-auto max-w-[104px]',
    };
  }

  if (normalized.includes('crown')) {
    return {
      src: '/assets/logos/crown.svg',
      alt: 'Crown Micro official logo',
      emblemClassName: 'h-2.5 w-auto max-w-[48px]',
      markClassName: 'h-4 w-auto max-w-[104px]',
    };
  }

  return null;
}

export function BrandEmblemIcon({
  brand,
  className = '',
}: {
  brand: string;
  className?: string;
}) {
  const asset = getOfficialBrandAsset(brand);
  if (!asset) return null;

  return (
    <span
      className={`inline-flex items-center justify-center rounded px-1.5 py-0.5 shrink-0 ${
        asset.darkBg
          ? 'bg-[#0B1F3A] border border-sky-400/30'
          : 'bg-white border border-slate-200/90'
      } ${className}`}
    >
      <img
        src={asset.src}
        alt={asset.alt}
        loading="lazy"
        className={`${asset.emblemClassName ?? 'h-3.5 w-auto'} object-contain`}
      />
    </span>
  );
}

interface BrandMarkLogoProps {
  brand: string;
  compact?: boolean;
}

export function BrandMarkLogo({ brand, compact = false }: BrandMarkLogoProps) {
  const asset = getOfficialBrandAsset(brand);

  if (asset) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-md border shrink-0 ${
          compact ? 'px-2 py-1 min-h-[30px]' : 'px-3 py-1.5 min-h-[36px]'
        } ${
          asset.darkBg
            ? 'bg-[#0B1F3A] border-sky-400/35'
            : 'bg-white border-slate-200 dark:border-sky-400/30'
        }`}
        title={brand}
      >
        <img
          src={asset.src}
          alt={asset.alt}
          loading="lazy"
          className={`${
            compact
              ? asset.markClassName ?? 'h-5 w-auto max-w-[88px]'
              : 'h-6 sm:h-7 w-auto max-w-[120px]'
          } object-contain`}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 shrink-0">
      <svg
        viewBox="0 0 28 28"
        className={compact ? 'w-5 h-5' : 'w-7 h-7'}
        aria-hidden="true"
      >
        <rect x="1" y="1" width="26" height="26" rx="6" fill="#0B1F3A" />
        <path
          d="M7 8h14v12H7z"
          fill="none"
          stroke="#10B981"
          strokeWidth="1.7"
        />
        <path d="M14 8v12M7 14h14" stroke="#38BDF8" strokeWidth="1.4" />
      </svg>
      <span
        className={`font-display font-bold tracking-tight text-[#0B1F3A] dark:text-white ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        {brand}
      </span>
    </span>
  );
}
