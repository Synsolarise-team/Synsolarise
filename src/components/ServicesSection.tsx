import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  GENERATED_IMAGES,
  SERVICE_CATEGORY_GROUPS,
  SOLAR_SERVICES,
  UPLOADED_MEDIA,
  getPointDetailText,
  type SectorId,
  type ServiceCategoryGroup,
} from '../data/synsolariseData';
import { CompactTouchLine, PointDetailItem } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { SectionHeadline } from './SectionHeadline';
import {
  SmartEquipmentIcon,
  resolveServiceIconKind,
} from './SmartEquipmentIcon';
import { useInViewport } from '../utils/rafScroll';

interface ServicesSectionProps {
  onRequestService: (serviceTitle: string) => void;
  highlightedSector?: SectorId;
}

interface ServiceWorkSlide {
  id: string;
  serviceTag: string;
  title: string;
  location: string;
  src: string;
  alt: string;
}

const SERVICES_SLIDE_INTERVAL_MS = 4200;

const SERVICES_WORK_SLIDES: ServiceWorkSlide[] = [
  {
    id: 'slide-goodwe-afo',
    serviceTag: 'Hybrid + Twin AFO Safety',
    title: 'GoodWe Hybrid & 3× Lithium Towers with Digital AC/DC Protection',
    location: 'Karachi · Completed Feature Wall',
    src: UPLOADED_MEDIA.goodweTripleBatteryShowcase,
    alt: 'SYNSOLARISE GoodWe hybrid inverter and triple GoodWe lithium bank with dual AFO fire balls',
  },
  {
    id: 'slide-solis-pylontech',
    serviceTag: 'High Voltage Commercial ESS',
    title: 'Dual Solis HV Inverters, GI Cable Ducting & 11-Module Pylontech Rack',
    location: 'Karachi · Live Commissioning',
    src: UPLOADED_MEDIA.teamDualSolisCommissioning,
    alt: 'SYNSOLARISE field team commissioning dual Solis high-voltage inverters beside 11-module Pylontech HV rack',
  },
  {
    id: 'slide-zing-10kw',
    serviceTag: 'Inverter + Maintenance Bypass',
    title: 'Zing IP66 10 kW Hybrid, 16 kWh LiFePO4 & Clopal Telemetry DB',
    location: 'Karachi · Residential ESS',
    src: UPLOADED_MEDIA.zing10kwCompleteWall,
    alt: 'Zing IP66 10 kW hybrid inverter wired neatly to 16 kWh LiFePO4 battery and Clopal protection DB',
  },
  {
    id: 'slide-rooftop-canopy',
    serviceTag: 'Elevated Rooftop Framing',
    title: 'High-Clearance Bifacial Canopy with Steel H-Beam Girders & Cable Trays',
    location: 'Karachi · Structural Engineering',
    src: UPLOADED_MEDIA.rooftopElevatedCanopyUnderside,
    alt: 'Elevated bifacial rooftop solar canopy mounted on structural steel columns and concrete footings',
  },
  {
    id: 'slide-wiring-meters',
    serviceTag: 'AC/DC Wiring & Calibration',
    title: 'Solis Hybrid + Zing 16 kWh Live 406V/229V Terminal Commissioning',
    location: 'Karachi · Switchgear Termination',
    src: UPLOADED_MEDIA.solisZingWiringInProgress,
    alt: 'Solis hybrid inverter wiring with orange DC leads and dual 406V/229V protection meters',
  },
  {
    id: 'slide-industrial-commissioning',
    serviceTag: 'On-Grid & Industrial Load Test',
    title: 'Three-Phase String Commissioning, CT Zero-Export & Load Testing',
    location: 'Commercial & Industrial Standard',
    src: GENERATED_IMAGES.commissioning,
    alt: 'SYNSOLARISE engineers performing solar inverter commissioning and electrical protection testing',
  },
];

export function ServicesSection({
  onRequestService,
  highlightedSector,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInViewport(sectionRef, '120px 0px 120px 0px');
  const prefersReducedMotion = useReducedMotion();

  const [activeGroup, setActiveGroup] = useState<ServiceCategoryGroup>('All');
  const [expandedServiceIds, setExpandedServiceIds] = useState<string[]>([
    'residential-solar',
    'commercial-solar',
  ]);

  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isAutoSliding, setIsAutoSliding] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!highlightedSector) return;
    setExpandedServiceIds((prev) => {
      const matchedId = `${highlightedSector}-solar`;
      return prev.includes(matchedId) ? prev : [matchedId, ...prev];
    });
  }, [highlightedSector]);

  useEffect(() => {
    if (prefersReducedMotion || !isAutoSliding || isHovered || !isInView) return;
    const timer = window.setInterval(() => {
      setSlideDirection(1);
      setSlideIndex((prev) => (prev + 1) % SERVICES_WORK_SLIDES.length);
    }, SERVICES_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isAutoSliding, isHovered, isInView]);

  const activeSlide = SERVICES_WORK_SLIDES[slideIndex] ?? SERVICES_WORK_SLIDES[0];

  const handleStepSlide = (delta: number) => {
    setSlideDirection(delta >= 0 ? 1 : -1);
    setSlideIndex(
      (prev) => (prev + delta + SERVICES_WORK_SLIDES.length) % SERVICES_WORK_SLIDES.length
    );
  };

  const handleJumpSlide = (targetIdx: number) => {
    setSlideDirection(targetIdx >= slideIndex ? 1 : -1);
    setSlideIndex(targetIdx);
  };

  const visibleServices = useMemo(() => {
    if (activeGroup === 'All') return SOLAR_SERVICES;
    return SOLAR_SERVICES.filter((service) => service.group === activeGroup);
  }, [activeGroup]);

  const allExpanded =
    visibleServices.length > 0 &&
    visibleServices.every((service) => expandedServiceIds.includes(service.id));

  const toggleService = (id: string) => {
    setExpandedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedServiceIds([]);
    } else {
      setExpandedServiceIds(visibleServices.map((s) => s.id));
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="bg-slate-50 dark:bg-[#0B1F3A] border-b border-[#0B1F3A]/15 dark:border-sky-400/20 py-14 lg:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Auto-Sliding SYNSOLARISE Installation Services Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-10 border-b border-emerald-700/25 dark:border-emerald-400/25">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <SectionHeadline kicker="Our Solar Services">
                End-to-end solar engineering, storage, protection, and{' '}
                <span className="text-emerald-700 dark:text-emerald-400">commissioning</span>.
              </SectionHeadline>
              <CompactTouchLine
                text="From residential rooftop setups and commercial hybrid systems to industrial power plants, zero-export controls, and high-voltage lithium battery banks—click + / − on any service line below to inspect technical deliverables."
                tone="emerald"
                className="mt-4 max-w-2xl"
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Filter solar services"
                className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#08162B] border border-slate-200 dark:border-sky-400/25 rounded-lg"
              >
                {SERVICE_CATEGORY_GROUPS.map((group) => {
                  const isActive = activeGroup === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveGroup(group)}
                      className={`interactive-tile-lift px-3 py-2 min-h-[38px] text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 ${
                        isActive
                          ? 'bg-[#0B1F3A] text-white dark:bg-emerald-600 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#0F2747]'
                      }`}
                    >
                      {group}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleToggleAll}
                className="btn-glass-premium interactive-tile-lift inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-mono font-semibold text-[#0B1F3A] dark:text-sky-200 cursor-pointer whitespace-nowrap shrink-0"
              >
                {allExpanded ? (
                  <>
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    Collapse All Lines
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Expand All Lines
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Automatic Sliding Works & Installation Services Carousel */}
          <div className="lg:col-span-6 flex">
            <div
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="card-surface-dark-gradient w-full rounded-2xl overflow-hidden border border-sky-400/35 shadow-lg flex flex-col justify-between text-white"
            >
              {/* Top Slider Control Bar */}
              <div className="px-4 py-2.5 bg-[#051026]/90 border-b border-white/15 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300 truncate">
                    Live Works Slide {String(slideIndex + 1).padStart(2, '0')} /{' '}
                    {String(SERVICES_WORK_SLIDES.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsAutoSliding((prev) => !prev)}
                    aria-label={
                      isAutoSliding
                        ? 'Pause automatic service works slider'
                        : 'Play automatic service works slider'
                    }
                    className="btn-glass-dark inline-flex items-center gap-1 px-2.5 h-8 rounded-full font-mono text-[11px] font-semibold cursor-pointer"
                  >
                    {isAutoSliding ? (
                      <>
                        <Pause className="w-3 h-3 text-amber-300" aria-hidden="true" />
                        <span>Auto</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                        <span>Play</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSlide(-1)}
                    aria-label="Previous installation service photo"
                    className="btn-glass-dark inline-flex items-center justify-center w-8 h-8 rounded-full cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSlide(1)}
                    aria-label="Next installation service photo"
                    className="btn-glass-dark inline-flex items-center justify-center w-8 h-8 rounded-full cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Sliding Photo Viewport */}
              <div className="relative h-[250px] sm:h-[290px] w-full bg-[#040C18] overflow-hidden">
                <AnimatePresence mode="wait" custom={slideDirection}>
                  <motion.div
                    key={activeSlide.id}
                    custom={slideDirection}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, x: slideDirection * 48 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, x: -slideDirection * 48 }
                    }
                    transition={{ duration: 0.34, ease: 'easeOut' }}
                    className="relative w-full h-full"
                  >
                    <img
                      src={activeSlide.src}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                    />
                    <ResilientImage
                      key={activeSlide.src}
                      src={activeSlide.src}
                      alt={activeSlide.alt}
                      fallbackTitle={activeSlide.title}
                      className="relative z-10 w-full h-full object-contain p-1.5"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#040C18]/92 via-[#040C18]/45 to-transparent pointer-events-none z-20" />
                    <span className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-[#051026]/88 backdrop-blur-sm border border-sky-400/40 font-mono text-[11px] font-bold text-amber-300">
                      {activeSlide.serviceTag}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Slide Caption + Clickable Dot Indicators */}
              <div className="px-4 py-3 bg-[#06152D] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-bold text-white truncate">
                    {activeSlide.title}
                  </p>
                  <p className="font-mono text-[11px] text-sky-200/85 truncate">
                    {activeSlide.location}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Select work slide">
                  {SERVICES_WORK_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIndex}
                      aria-label={`View slide ${idx + 1}: ${s.serviceTag}`}
                      onClick={() => handleJumpSlide(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === slideIndex
                          ? 'w-6 bg-emerald-400'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Services Expandable / Collapsible Tabs (+ / -) */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {visibleServices.map((service, idx) => {
            const isExpanded = expandedServiceIds.includes(service.id);
            const panelId = `service-panel-${service.id}`;
            const isSectorMatched =
              highlightedSector &&
              service.id.toLowerCase().includes(highlightedSector);

            return (
              <article
                key={service.id}
                className={`card-surface-gradient card-interactive-lift group border rounded-xl overflow-hidden ${
                  isSectorMatched || isExpanded
                    ? 'border-emerald-700/70 dark:border-emerald-400/70'
                    : 'border-[#0B1F3A]/20 dark:border-sky-400/20 hover:border-emerald-700 dark:hover:border-emerald-400'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => toggleService(service.id)}
                  className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/50 dark:hover:bg-[#133159]/40 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-lg inline-flex items-center justify-center shrink-0 ${
                        idx % 2 === 0 ? 'icon-frame-emerald' : 'icon-frame-cobalt'
                      }`}
                    >
                      <SmartEquipmentIcon
                        kind={resolveServiceIconKind(service.id)}
                        className="w-5 h-5"
                      />
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          {service.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{service.group}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white mt-0.5 leading-snug">
                        {service.title}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`interactive-tile-lift w-9 h-9 rounded-md border inline-flex items-center justify-center shrink-0 ${
                      isExpanded
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-emerald-600 dark:border-emerald-500'
                        : 'bg-slate-50 dark:bg-[#08162B] text-[#0B1F3A] dark:text-sky-300 border-slate-300 dark:border-sky-400/30'
                    }`}
                  >
                    {isExpanded ? (
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div
                    id={panelId}
                    className="px-5 pb-5 pt-3 border-t border-slate-200/80 dark:border-sky-400/15 space-y-4"
                  >
                    <CompactTouchLine
                      text={service.summary}
                      tone={idx % 2 === 0 ? 'emerald' : 'blue'}
                    />

                    <ul className="pt-3 border-t border-slate-100 dark:border-sky-400/15 space-y-1.5">
                      {service.deliverables.map((item, itemIdx) => {
                        const useGreen = (idx + itemIdx) % 2 === 0;
                        return (
                          <PointDetailItem
                            key={item}
                            label={item}
                            detailText={getPointDetailText(item, service.title)}
                            tone={useGreen ? 'emerald' : 'blue'}
                            leadingIcon={
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 border ${
                                  useGreen
                                    ? 'bg-emerald-700/12 border-emerald-700/40 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-400/50 dark:text-emerald-300'
                                    : 'bg-blue-900/10 border-blue-800/35 text-[#0B1F3A] dark:bg-sky-500/20 dark:border-sky-400/50 dark:text-sky-300'
                                }`}
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            }
                          />
                        );
                      })}
                    </ul>

                    <div className="pt-3 border-t border-slate-100 dark:border-sky-400/15 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => onRequestService(service.title)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] dark:text-sky-300 hover:text-emerald-700 dark:hover:text-emerald-300 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 rounded-sm"
                      >
                        Inquire About {service.title}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
