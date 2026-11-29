import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Award,
  Briefcase,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  MessageCircle,
  Pause,
  Play,
  ShieldCheck,
  ShoppingBag,
  Wrench,
  Youtube,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  COMPANY_INFO,
  UPLOADED_MEDIA,
} from '../data/synsolariseData';
import { CompactTouchLine } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { AnimatedSynsolariseText, SynsolariseLogo } from './SynsolariseLogo';
import { RafScrollParallax } from './RafScrollMotion';
import { rafScrollToElement, useInViewport } from '../utils/rafScroll';

interface HeroSectionProps {
  onOpenStore: () => void;
  onOpenInformation: () => void;
  onOpenSolarAnimation: () => void;
  onRequestQuote: () => void;
}

const EPC_CYCLE_MS = 5200;

interface EpcPillarStage {
  id: string;
  step: string;
  phaseLabel: string;
  title: string;
  summary: string;
  keyPoints: string[];
  imageSrc: string;
  imageAlt: string;
  badgeText: string;
  icon: typeof Compass;
}

const EPC_INSTALLATION_PILLARS: EpcPillarStage[] = [
  {
    id: 'epc-engineering',
    step: '01',
    phaseLabel: 'Engineering & Site Audit',
    title: 'Precision Rooftop Survey, Shadow Study & Load Engineering',
    summary:
      'Every project begins with roof structural assessment, hourly appliance load profiling, and DC string sizing for maximum lifetime kWh yield.',
    keyPoints: [
      'Complete sun-path & shading audit before structural fabrication',
      'Customized hybrid, on-grid, or zero-export CT architecture',
      'Single-line electrical diagram (SLD) & BOQ transparency',
    ],
    imageSrc: UPLOADED_MEDIA.rooftopElevatedCanopyUnderside,
    imageAlt: 'Elevated bifacial rooftop solar array mounted on heavy-duty steel canopy structure in Karachi',
    badgeText: 'E · Engineering & Steel Framing',
    icon: Compass,
  },
  {
    id: 'epc-procurement',
    step: '02',
    phaseLabel: 'Procurement & Protection',
    title: 'Tier-1 Sourcing & IEC-Standard AC/DC Safety Switchgear',
    summary:
      'As turnkey EPC installers, we source genuine manufacturer-backed gear paired with factory-tested breakers, SPDs, twin AFO fire balls, and pure copper cabling.',
    keyPoints: [
      'Dedicated AC & DC distribution boxes with digital volt/amp meters',
      'Twin AFO thermal fire suppression & rotary bypass isolators',
      'Verified brand warranties with serialized hardware documentation',
    ],
    imageSrc: UPLOADED_MEDIA.goodweTripleBatteryShowcase,
    imageAlt: 'Completed GoodWe hybrid inverter and triple GoodWe lithium battery bank with twin AFO fire balls and protection DBs',
    badgeText: 'P · Protection & Fire Safety',
    icon: ShieldCheck,
  },
  {
    id: 'epc-construction',
    step: '03',
    phaseLabel: 'Construction & Mounting',
    title: 'Galvanized Trunking, Elevated Structures & Neat Conduit Installation',
    summary:
      'Trained company technicians execute high-wind-rated steel mounting, galvanized cable trays, clean EMT/PVC conduit runs, and wall-mounted commissioning.',
    keyPoints: [
      'Hot-dip galvanized steel frames & GI cable ducting built for long life',
      'Sealed roof penetrations & vibration-free inverter mounting clearances',
      'Clear labeling across grid bypass, essential load, and battery isolators',
    ],
    imageSrc: UPLOADED_MEDIA.solisPylontechCompletedRoom,
    imageAlt: 'Completed Solis HV inverter with galvanized trunking and 11-module Pylontech battery rack in Karachi',
    badgeText: 'C · Precision Civil & Electrical',
    icon: Wrench,
  },
  {
    id: 'epc-commissioning',
    step: '04',
    phaseLabel: 'Commissioning & Net-Metering',
    title: 'DISCO Green-Meter Approval, Load Testing & Ongoing Support',
    summary:
      'We handle full AEDB/NEPRA green-meter documentation, BMS communication sync, live outage changeover verification, and after-sales care.',
    keyPoints: [
      'End-to-end utility net-metering & bi-directional meter facilitation',
      'Full BMS communication, zero-export CT & transfer-time verification',
      'Direct post-handover monitoring & maintenance desk support',
    ],
    imageSrc: UPLOADED_MEDIA.teamDualSolisCommissioning,
    imageAlt: 'SYNSOLARISE field engineers commissioning dual Solis HV inverters and 11-module Pylontech HV rack',
    badgeText: 'Handover & Field Team',
    icon: FileCheck2,
  },
];

const EPC_COMPANY_STRENGTHS = [
  {
    value: 'Full-Scope EPC Installers',
    label: 'Single-point responsibility from engineering design to live power generation.',
  },
  {
    value: 'PEC & IEC Safety Compliance',
    label: 'Dedicated AC/DC breakers, surge protection, changeover bypass & dual earthing.',
  },
  {
    value: 'Residential to Industrial',
    label: 'Scalable installations from 3 kW homes up to 125+ kW commercial & factory roofs.',
  },
  {
    value: 'Transparent BOQ & Support',
    label: 'Itemized material bills, net-metering handling, and direct consultant accountability.',
  },
];

export function HeroSection({
  onOpenStore,
  onOpenInformation,
  onOpenSolarAnimation,
  onRequestQuote,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const isInView = useInViewport(heroRef, '120px 0px 120px 0px');
  const prefersReducedMotion = useReducedMotion();
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion || !autoRotate || !isInView) return;
    const timer = window.setInterval(() => {
      setSlideDirection(1);
      setActivePillarIndex((prev) => (prev + 1) % EPC_INSTALLATION_PILLARS.length);
    }, EPC_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, autoRotate, isInView]);

  const activePillar = EPC_INSTALLATION_PILLARS[activePillarIndex];

  const handleSelectPillar = (idx: number) => {
    setSlideDirection(idx >= activePillarIndex ? 1 : -1);
    setActivePillarIndex(idx);
  };

  const handleStepPillar = (delta: number) => {
    setSlideDirection(delta >= 0 ? 1 : -1);
    setActivePillarIndex(
      (prev) => (prev + delta + EPC_INSTALLATION_PILLARS.length) % EPC_INSTALLATION_PILLARS.length
    );
  };

  return (
    <section
      ref={heroRef}
      id="top"
      className={`relative synsolarise-canvas-bg solar-blueprint-grid border-b border-slate-200 dark:border-sky-400/20 overflow-hidden transition-colors duration-200 ${
        !isInView ? 'perf-paused' : ''
      }`}
    >
      {/* Top Brand Accent Bar matching All Official Logo Colors */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#061A40] via-[#0052CC] via-[#0EA5E9] via-[#22C55E] to-[#F97316] dark:from-[#051026] dark:via-[#38BDF8] dark:via-[#22C55E] dark:to-[#FACC15] solar-gradient-flow" />

      {/* Subtle Ambient Solar Circuit Grid Backdrop with non-blocking rAF GPU Parallax */}
      <RafScrollParallax speed={24} className="absolute inset-0 pointer-events-none">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 540"
          fill="none"
          className="w-full h-full object-cover opacity-[0.075] dark:opacity-[0.16] pointer-events-none"
        >
          <defs>
            <linearGradient id="hero-solar-green-blue" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0052CC" />
              <stop offset="35%" stopColor="#0EA5E9" />
              <stop offset="68%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <path
            d="M-40 120 H220 L290 65 H560 L640 130 H960 L1060 55 H1480"
            stroke="url(#hero-solar-green-blue)"
            strokeWidth="2"
            strokeDasharray="18 14"
            className={!prefersReducedMotion ? 'animate-solar-dash' : ''}
          />
          <path
            d="M-40 430 H310 L390 365 H720 L800 420 H1160 L1250 355 H1480"
            stroke="#22C55E"
            strokeWidth="1.6"
            strokeDasharray="12 12"
            className={!prefersReducedMotion ? 'animate-solar-dash' : ''}
          />
        </svg>
      </RafScrollParallax>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
        {/* TOP EPC BANNER: Official Crest Sync + End-to-End Solar EPC Phases */}
        <div className="card-surface-dark-gradient relative rounded-2xl overflow-hidden border border-sky-400/35 shadow-lg mb-7 p-4 sm:p-5">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 overflow-hidden pointer-events-none opacity-25"
          >
            <svg
              viewBox="0 0 1200 70"
              preserveAspectRatio="none"
              className={`w-[200%] h-full ${!prefersReducedMotion ? 'animate-wave-slide' : ''}`}
            >
              <path
                d="M0,34 C150,4 300,64 450,34 C600,4 750,64 900,34 C1050,4 1200,64 1200,34 L1200,70 L0,70 Z"
                fill="#22C55E"
                fillOpacity="0.45"
              />
            </svg>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
            {/* Brand EPC Identity */}
            <div className="lg:col-span-4 flex items-center">
              <div className="inline-flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl bg-[#051026]/90 border border-sky-300/25 shadow-inner w-full sm:w-auto">
                <span className="inline-flex p-[2px] rounded-xl bg-gradient-to-br from-[#FACC15] via-[#22C55E] to-[#0EA5E9] shadow-sm shrink-0">
                  <span className="inline-flex items-center justify-center bg-white p-1.5 rounded-[10px]">
                    <SynsolariseLogo size={38} animated showOrbit />
                  </span>
                </span>
                <div className="min-w-0">
                  <AnimatedSynsolariseText
                    variant="light"
                    className="text-lg sm:text-xl tracking-tight"
                  />
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FACC15] mt-0.5">
                    Future is Solar · EPC Installers
                  </p>
                </div>
              </div>
            </div>

            {/* 4 Interactive EPC Execution Pillar Buttons */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {EPC_INSTALLATION_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                const isActive = idx === activePillarIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectPillar(idx)}
                    className={`rounded-xl p-2.5 min-h-[70px] border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isActive
                        ? 'bg-white text-[#091E42] border-amber-400 ring-2 ring-amber-400/50 shadow-md'
                        : 'bg-[#0B1B33]/90 text-white border-white/20 hover:border-sky-300/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          isActive ? 'text-[#0052CC]' : 'text-amber-300'
                        }`}
                      >
                        {pillar.step}
                      </span>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-emerald-700' : 'text-emerald-300'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p
                      className={`text-xs font-display font-bold leading-tight ${
                        isActive ? 'text-[#091E42]' : 'text-sky-50'
                      }`}
                    >
                      {pillar.phaseLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* MAIN FRONT DISPLAY AREA: Left EPC Positioning & Key Strengths | Right EPC Installation Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Company Role as EPC Installers & Key Strengths */}
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400 mb-3">
                <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>Turnkey Solar EPC Contractor · Pakistan</span>
              </div>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="font-display font-bold text-[#091E42] dark:text-white tracking-[-0.025em] leading-[1.06] mb-4"
                style={{
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.2rem)',
                  textWrap: 'balance',
                }}
              >
                End-to-End{' '}
                <span className="text-[#0052CC] dark:text-sky-400">
                  Solar EPC
                </span>{' '}
                Installation.
              </motion.h1>

              {/* Direct-Access Bulleted Action List below Headline */}
              <ul
                aria-label="Direct Solar Actions"
                className="mb-5 flex flex-col gap-2.5 max-w-md pl-0.5"
              >
                <li className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#0052CC] to-[#38BDF8] ring-4 ring-[#0052CC]/18 dark:ring-[#38BDF8]/25 shrink-0"
                  />
                  <motion.button
                    type="button"
                    onClick={() => rafScrollToElement('load-calculator')}
                    whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    className="btn-cobalt-glow group w-full inline-flex items-center justify-between gap-2 px-4 py-2 min-h-[46px] rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#38BDF8]/25 border border-sky-200/55 inline-flex items-center justify-center shrink-0">
                        <Calculator className="w-3.5 h-3.5 text-sky-100" aria-hidden="true" />
                      </span>
                      <span className="truncate">Home Load Calculator</span>
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-sky-200 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.button>
                </li>

                <li className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#F97316] to-[#EF4444] ring-4 ring-[#EF4444]/18 dark:ring-[#F97316]/25 shrink-0"
                  />
                  <motion.a
                    href={COMPANY_INFO.youtubeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    className="btn-crimson-glow group w-full inline-flex items-center justify-between gap-2 px-4 py-2 min-h-[46px] rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-white/20 border border-orange-100/60 inline-flex items-center justify-center shrink-0">
                        <Youtube className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                      </span>
                      <span className="truncate">YouTube {COMPANY_INFO.youtubeHandle}</span>
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-orange-100 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.a>
                </li>

                <li className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#FACC15] to-[#F97316] ring-4 ring-[#FACC15]/25 dark:ring-[#FACC15]/28 shrink-0"
                  />
                  <motion.button
                    type="button"
                    onClick={onOpenStore}
                    whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                    className="btn-solar-amber group w-full inline-flex items-center justify-between gap-2 px-4 py-2 min-h-[46px] rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#061A40]/15 border border-[#061A40]/25 inline-flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-3.5 h-3.5 text-[#061A40]" aria-hidden="true" />
                      </span>
                      <span className="truncate">Inverter &amp; Battery Store</span>
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#061A40] shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </motion.button>
                </li>
              </ul>

              <p className="font-display text-base sm:text-lg font-semibold text-[#EA580C] dark:text-[#FACC15] mb-2.5">
                {COMPANY_INFO.tagline}
              </p>

              <CompactTouchLine
                text="As certified solar EPC installers, SYNSOLARISE delivers engineered site surveys, Tier-1 procurement, galvanized structural mounting, IEC-compliant AC/DC protection, and DISCO net-metering under one roof."
                tone="emerald"
                className="max-w-xl mb-5"
              />

              {/* Company Core EPC Key Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                {[
                  {
                    text: 'Turnkey Engineering, Procurement & Construction',
                    frame: 'icon-frame-emerald',
                    icon: CheckCircle2,
                  },
                  {
                    text: 'Custom On-Grid, Hybrid & Zero-Export Commissioning',
                    frame: 'icon-frame-cobalt',
                    icon: Zap,
                  },
                  {
                    text: 'IEC Switchgear, SPDs, Earthing & Clean Conduit Routing',
                    frame: 'icon-frame-amber',
                    icon: ShieldCheck,
                  },
                  {
                    text: 'AEDB / NEPRA Green-Meter Processing & Aftercare',
                    frame: 'icon-frame-emerald',
                    icon: FileCheck2,
                  },
                ].map((strength) => {
                  const Icon = strength.icon;
                  return (
                    <div
                      key={strength.text}
                      className="group card-surface-gradient interactive-tile-lift flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-sky-400/20 px-3 py-2.5 text-xs font-medium text-[#091E42] dark:text-slate-100"
                    >
                      <span
                        className={`${strength.frame} w-6 h-6 rounded-lg inline-flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span>{strength.text}</span>
                    </div>
                  );
                })}
              </div>

              {/* Symmetrical 2-Column Primary Capsule Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  onClick={onRequestQuote}
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  className="btn-cobalt-glow group w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[48px] text-sm font-bold rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <Briefcase className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
                  <span>Book EPC Site Survey</span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>

                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-premium w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-bold rounded-full whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-100 shrink-0" aria-hidden="true" />
                  <span>WhatsApp {COMPANY_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-sky-400/20 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
              <span>
                Led by <strong className="text-[#091E42] dark:text-white">{COMPANY_INFO.owner}</strong> · {COMPANY_INFO.designation}
              </span>
              <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Residential · Commercial · Industrial
              </span>
            </div>
          </div>

          {/* Right Column: EPC Field Execution Showcase (No Individual Product Cards) */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="card-surface-dark-gradient card-interactive-lift relative rounded-2xl overflow-hidden border border-sky-400/30 text-white p-4 sm:p-5 flex-1 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#16A34A] via-[#38BDF8] to-[#F59E0B] solar-gradient-flow"
              />

              {/* Showcase Header */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-white/15">
                <div className="min-w-0 flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-amber-300 tabular-nums">
                    EPC Service Phase {activePillar.step} / 0{EPC_INSTALLATION_PILLARS.length}
                  </span>
                  <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
                    {EPC_INSTALLATION_PILLARS.map((p, idx) => (
                      <span
                        key={p.id}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activePillarIndex
                            ? 'w-5 bg-amber-300'
                            : 'w-1.5 bg-white/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    aria-label={autoRotate ? 'Pause automatic slide' : 'Resume automatic slide'}
                    className="btn-glass-dark interactive-tile-lift inline-flex items-center gap-1 px-2.5 h-9 rounded-full font-mono text-[11px] font-semibold text-sky-100 hover:text-white cursor-pointer"
                  >
                    {autoRotate ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                        <span>Auto</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                        <span>Paused</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPillar(-1)}
                    aria-label="Previous EPC phase"
                    className="btn-glass-dark interactive-tile-lift inline-flex items-center justify-center w-9 h-9 rounded-full text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPillar(1)}
                    aria-label="Next EPC phase"
                    className="btn-glass-dark interactive-tile-lift inline-flex items-center justify-center w-9 h-9 rounded-full text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Active EPC Service Spotlight */}
              <div className="my-4 overflow-hidden">
                <AnimatePresence mode="wait" custom={slideDirection}>
                  <motion.div
                    key={activePillar.id}
                    custom={slideDirection}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, x: slideDirection * 32 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, x: -slideDirection * 32 }
                    }
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="space-y-4"
                  >
                    <div className="relative h-60 sm:h-72 rounded-xl bg-[#040C18] border border-white/20 overflow-hidden shadow-md">
                      <img
                        src={activePillar.imageSrc}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-30 pointer-events-none"
                      />
                      <ResilientImage
                        key={activePillar.imageSrc}
                        src={activePillar.imageSrc}
                        alt={activePillar.imageAlt}
                        fallbackTitle={activePillar.phaseLabel}
                        className="relative z-10 w-full h-full object-contain p-1.5"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#040C18]/75 via-[#040C18]/25 to-transparent pointer-events-none z-20" />
                      <span className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-[#051026]/88 backdrop-blur-sm border border-emerald-400/40 font-mono text-[11px] font-bold text-emerald-300">
                        {activePillar.badgeText}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                        {activePillar.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                        {activePillar.summary}
                      </p>

                      <ul className="mt-3 space-y-1.5">
                        {activePillar.keyPoints.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2 text-xs text-sky-100"
                          >
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Symmetrical Bottom EPC CTA Bar */}
              <div className="pt-3.5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenInformation}
                  className="btn-glass-dark w-full inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold text-sky-100 hover:text-white whitespace-nowrap cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  <span>Inspect EPC Services</span>
                </button>

                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="btn-solar-amber w-full inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <span>Request EPC Proposal</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-Column Company Strengths Strip */}
        <div className="mt-7 pt-5 border-t border-slate-200 dark:border-sky-400/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {EPC_COMPANY_STRENGTHS.map((item, idx) => (
            <div
              key={item.value}
              className={`card-surface-gradient card-interactive-lift flex flex-col rounded-xl p-3.5 border border-slate-200 dark:border-sky-400/20 border-t-2 ${
                idx % 2 === 0
                  ? 'border-t-emerald-700 dark:border-t-emerald-400'
                  : 'border-t-[#0052CC] dark:border-t-sky-400'
              }`}
            >
              <span className="font-display text-sm sm:text-base font-bold text-[#091E42] dark:text-white">
                {item.value}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Downward Scroll Cue -> Live Power Controls */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onOpenSolarAnimation}
            aria-label="Scroll down to Live Power Controls, Home Load Calculator, and Buying Section"
            className="group interactive-tile-lift inline-flex flex-col items-center gap-1.5 px-4 py-2 min-h-[48px] rounded-xl text-slate-600 dark:text-slate-300 hover:text-[#0052CC] dark:hover:text-amber-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] dark:focus-visible:ring-amber-400"
          >
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] opacity-85 group-hover:opacity-100 transition-opacity">
              Continue to Live Power Controls
            </span>
            <span className="icon-frame-cobalt relative inline-flex items-center justify-center w-10 h-10 rounded-full shadow-sm group-hover:border-[#0052CC] dark:group-hover:border-amber-400">
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.35, 0, 0.35] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-emerald-500/20 dark:bg-sky-400/25 pointer-events-none"
                />
              )}
              <motion.span
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [-2, 3, -2], opacity: [0.8, 1, 0.8] }
                }
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative inline-flex items-center justify-center"
              >
                <ArrowDown className="w-4 h-4 text-[#0052CC] dark:text-sky-400" />
              </motion.span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
