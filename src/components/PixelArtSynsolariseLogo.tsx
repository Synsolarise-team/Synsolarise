import { useReducedMotion } from 'motion/react';

interface PixelArtSynsolariseLogoProps {
  className?: string;
}

/**
 * Refined decorative solar-energy vector animation synced to the official
 * SYNSOLARISE crest colors (Navy #091E42, Leaf Emerald #15803D, Cobalt #0052CC, Sunburst Gold #F59E0B).
 * Replaces the legacy Pixel-Sync artwork while retaining export compatibility.
 */
export function SolarEnergyBrandEmblem({
  className = '',
}: PixelArtSynsolariseLogoProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`inline-flex items-center gap-4 px-4 py-3 rounded-2xl bg-gradient-to-br from-[#07162E] via-[#091E42] to-[#0B2A4A] border border-sky-400/30 shadow-lg ${className}`}
    >
      {/* Refined Decorative Solar Energy Emblem (Sun Corona + Orbital Crest + PV Cell Horizon) */}
      <div className="relative w-20 h-14 shrink-0 rounded-xl bg-[#051022] border border-emerald-400/25 overflow-hidden flex items-center justify-center p-1">
        <svg
          viewBox="0 0 80 56"
          fill="none"
          role="img"
          aria-label="SYNSOLARISE refined solar energy animated emblem"
          className="w-full h-full overflow-visible"
        >
          <defs>
            <radialGradient id="footer-solar-corona" cx="50%" cy="42%" r="48%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="footer-pv-face" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#091E42" />
              <stop offset="55%" stopColor="#0052CC" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
            <linearGradient id="footer-photon-arc" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>

          {/* Soft Golden Solar Aura */}
          <circle
            cx="40"
            cy="22"
            r="20"
            fill="url(#footer-solar-corona)"
            className={!prefersReducedMotion ? 'animate-solar-corona' : ''}
          />

          {/* Orbiting Clean-Energy Ring */}
          <circle
            cx="40"
            cy="22"
            r="16.5"
            stroke="url(#footer-photon-arc)"
            strokeWidth="1.35"
            strokeDasharray="10 6 4 6"
            strokeLinecap="round"
            opacity="0.82"
            className={!prefersReducedMotion ? 'animate-solar-orbit origin-[40px_22px]' : ''}
          />

          {/* Golden Rising Sun Core */}
          <path
            d="M27.5 27.5C27.5 20.6 33.1 15 40 15C46.9 15 52.5 20.6 52.5 27.5H27.5Z"
            fill="#F59E0B"
          />
          <path
            d="M31 27.5C31 22.5 35 18.5 40 18.5C45 18.5 49 22.5 49 27.5H31Z"
            fill="#FCD34D"
          />

          {/* Twin Emerald Leaf Wing Accents (synced to logo) */}
          <path
            d="M39.2 28C39.2 22.5 34.4 19 28.4 20.2C29.4 24.8 33.6 28 39.2 28Z"
            fill="#16A34A"
          />
          <path
            d="M40.8 28C40.8 22.5 45.6 19 51.6 20.2C50.6 24.8 46.4 28 40.8 28Z"
            fill="#22C55E"
          />

          {/* Angled Solar PV Array Base */}
          <polygon
            points="12,48 21,31 59,31 68,48"
            fill="url(#footer-pv-face)"
            stroke="#7DD3FC"
            strokeOpacity="0.65"
            strokeWidth="1.1"
          />
          {/* Crisp PV Grid Lines */}
          <line x1="17" y1="39.5" x2="63" y2="39.5" stroke="#BAE6FD" strokeOpacity="0.45" strokeWidth="0.9" />
          <line x1="30" y1="31" x2="25" y2="48" stroke="#BAE6FD" strokeOpacity="0.4" strokeWidth="0.9" />
          <line x1="40" y1="31" x2="40" y2="48" stroke="#BAE6FD" strokeOpacity="0.4" strokeWidth="0.9" />
          <line x1="50" y1="31" x2="55" y2="48" stroke="#BAE6FD" strokeOpacity="0.4" strokeWidth="0.9" />

          {/* Traveling Photon Flow Wave Along Horizon */}
          <path
            d="M6 52 Q 23 47, 40 52 T 74 52"
            stroke="url(#footer-photon-arc)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="10 8"
            className={!prefersReducedMotion ? 'animate-solar-dash' : ''}
          />
          {!prefersReducedMotion && (
            <circle r="2.2" fill="#FDE047">
              <animateMotion
                dur="2.4s"
                repeatCount="indefinite"
                path="M6 52 Q 23 47, 40 52 T 74 52"
              />
            </circle>
          )}
        </svg>

        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent animate-sun-glint pointer-events-none"
          />
        )}
      </div>

      {/* Brand Signature & Harmonic Solar Irradiance Ribbon */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm sm:text-base font-extrabold tracking-[0.14em] text-white">
            SYN<span className="text-emerald-300">SOLAR</span>
            <span className="text-sky-300">ISE</span>
          </span>
          <span className="text-[10px] font-mono font-semibold text-amber-300 tracking-wide">
            Solar Harmony
          </span>
        </div>
        <p className="font-mono text-[11px] text-slate-300 mt-0.5">
          Clean Energy · Bright Future · 1.5 kW – 125+ kW
        </p>

        {/* Smooth Harmonic Solar Spectrum Ribbon */}
        <div
          aria-hidden="true"
          className="mt-2 h-1.5 w-44 max-w-full rounded-full bg-slate-800/90 overflow-hidden"
        >
          <div
            className={`h-full w-full rounded-full bg-gradient-to-r from-[#16A34A] via-[#38BDF8] to-[#F59E0B] ${
              !prefersReducedMotion ? 'solar-gradient-flow' : ''
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export function PixelArtSynsolariseLogo({
  className = '',
}: PixelArtSynsolariseLogoProps) {
  return <SolarEnergyBrandEmblem className={className} />;
}
