import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Camera,
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
  Maximize2,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { COMPANY_INFO, UPLOADED_MEDIA } from '../data/synsolariseData';
import { ResilientImage } from './ResilientImage';
import { RafScrollReveal } from './RafScrollMotion';
import { useInViewport } from '../utils/rafScroll';

type GalleryFilterCategory =
  | 'All Works'
  | 'Best Showcase'
  | 'Team in Action'
  | 'Rooftop Structures'
  | 'GoodWe & Zing ESS'
  | 'Solis & Pylontech HV'
  | 'Guides & Brand';

interface UploadedPictureItem {
  id: string;
  code: string;
  category: Exclude<GalleryFilterCategory, 'All Works' | 'Best Showcase'>;
  isBest?: boolean;
  location: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  bgTone: 'dark' | 'light';
}

const GALLERY_FILTER_TABS: GalleryFilterCategory[] = [
  'All Works',
  'Best Showcase',
  'Team in Action',
  'Rooftop Structures',
  'GoodWe & Zing ESS',
  'Solis & Pylontech HV',
  'Guides & Brand',
];

const UPLOADED_PICTURES: UploadedPictureItem[] = [
  // === Best Flagship Installations ===
  {
    id: 'goodwe-triple-afo-feature',
    code: 'Best Pick · 01',
    category: 'GoodWe & Zing ESS',
    isBest: true,
    location: 'Karachi · Completed Wall',
    title: 'GoodWe Hybrid & 3× GoodWe Lithium Towers with Twin AFO Fire Balls',
    caption:
      'Recessed blue-backlit electrical alcove featuring a wall-mounted GoodWe hybrid inverter, three parallel floor-standing GoodWe lithium cabinets, twin AFO thermal fire balls, rotary changeover, and digital protection DBs.',
    src: UPLOADED_MEDIA.goodweTripleBatteryShowcase,
    alt: 'GoodWe hybrid inverter and three floor-standing GoodWe lithium batteries with twin AFO fire balls and backlit alcove',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-dual-active-wall',
    code: 'Best Pick · 02',
    category: 'GoodWe & Zing ESS',
    isBest: true,
    location: 'Completed ESS Room',
    title: 'GoodWe Hybrid & Twin Active GoodWe Lithium Banks with SM Metering DB',
    caption:
      'Architectural grooved feature wall housing a GoodWe hybrid inverter, twin powered-on GoodWe lithium towers (blue & emerald status rings), an AFO auto fire ball, pilot-light selector switch, and SM distribution panel.',
    src: UPLOADED_MEDIA.goodweDualActiveWall,
    alt: 'Wall-mounted GoodWe hybrid inverter above twin active GoodWe lithium towers with AFO fire ball and SM distribution cabinet',
    bgTone: 'dark',
  },
  {
    id: 'zing-10kw-complete-wall',
    code: 'Best Pick · 03',
    category: 'GoodWe & Zing ESS',
    isBest: true,
    location: 'Karachi · Residential ESS',
    title: 'Zing IP66 10 kW Hybrid Inverter & 16 kWh LiFePO4 Battery Wall',
    caption:
      'Wall-mounted ZING-SP66-10KW IP66 hybrid inverter paired with a 51.2V 314Ah (16 kWh) Zing LiFePO4 tower, Clopal protection DB showing live 228V output, and rotary maintenance bypass switch.',
    src: UPLOADED_MEDIA.zing10kwCompleteWall,
    alt: 'Zing IP66 10 kW hybrid inverter wired cleanly to Zing 51.2V 314Ah floor battery and Clopal distribution board',
    bgTone: 'dark',
  },
  {
    id: 'solis-pylontech-completed-room',
    code: 'Best Pick · 04',
    category: 'Solis & Pylontech HV',
    isBest: true,
    location: 'Karachi · HV Battery Room',
    title: 'Solis High-Voltage Inverter, GI Trunking & 11-Module Pylontech Rack',
    caption:
      'Industrial-grade battery room featuring Solis HV inverter fed through galvanized steel cable ducting, lockable steel switchgear cabinet, and an 11-module Pylontech HV stack.',
    src: UPLOADED_MEDIA.solisPylontechCompletedRoom,
    alt: 'Completed Solis high-voltage inverter with galvanized ducting, steel switchgear cabinet, and 11-module Pylontech rack in Karachi',
    bgTone: 'dark',
  },
  {
    id: 'rooftop-elevated-canopy-underside',
    code: 'Best Pick · 05',
    category: 'Rooftop Structures',
    isBest: true,
    location: 'Karachi · Rooftop Canopy',
    title: 'Elevated Bifacial Rooftop Solar Canopy & Heavy Steel H-Beam Framing',
    caption:
      'High-clearance elevated bifacial N-Type array supported on painted structural columns and concrete pedestal footings, keeping terrace space shaded with neat dressed DC loops.',
    src: UPLOADED_MEDIA.rooftopElevatedCanopyUnderside,
    alt: 'Underside of elevated bifacial rooftop solar canopy on structural steel girders and concrete footings in Karachi',
    bgTone: 'dark',
  },
  {
    id: 'pylontech-11-module-rack-closeup',
    code: 'Best Pick · 06',
    category: 'Solis & Pylontech HV',
    isBest: true,
    location: 'Karachi · SC1000 HV ESS',
    title: '11-Module Pylontech HV Battery Stack & SC1000 BMS Controller',
    caption:
      'Close-up inspection of dual-column Pylontech high-voltage battery rack showing series DC orange power jumpers, daisy-chained CAN telemetry cables, and SC1000 master BMS unit.',
    src: UPLOADED_MEDIA.pylontech11ModuleRackCloseup,
    alt: 'Close-up of 11-module Pylontech high-voltage rack and SC1000 BMS controller with orange HV harnesses',
    bgTone: 'dark',
  },

  // === SYNSOLARISE Team Works in Action ===
  {
    id: 'team-dual-solis-commissioning',
    code: 'Team Work · 07',
    category: 'Team in Action',
    location: 'Karachi · Live Commissioning',
    title: 'SYNSOLARISE Engineers Commissioning Dual Solis HV & Pylontech ESS',
    caption:
      'Three SYNSOLARISE field specialists actively testing dual parallel Solis high-voltage inverters, AC/DC breaker DB, and 11-module Pylontech HV rack on-site in Karachi.',
    src: UPLOADED_MEDIA.teamDualSolisCommissioning,
    alt: 'SYNSOLARISE engineering team testing dual Solis HV inverters beside 11-module Pylontech battery rack in Karachi',
    bgTone: 'dark',
  },
  {
    id: 'onsite-inverter-team-handover',
    code: 'Team Work · 08',
    category: 'Team in Action',
    location: 'Karachi · Site Handover',
    title: 'SYNSOLARISE Field Team Beside Commissioned IP66 Hybrid & Lithium Wall',
    caption:
      'On-site handover photo inside the client electrical room showing wall-mounted IP66 inverter, labeled AC/DC protection DB, concealed PVC trunking, and floor-standing lithium battery.',
    src: UPLOADED_MEDIA.onsiteInverterTeam,
    alt: 'SYNSOLARISE engineers standing beside commissioned IP66 inverter, distribution panel, and floor lithium battery',
    bgTone: 'dark',
  },
  {
    id: 'solis-zing-wiring-in-progress',
    code: 'Team Work · 09',
    category: 'Team in Action',
    location: 'Karachi · Active Wiring',
    title: 'Solis Hybrid + Zing 16 kWh Battery & Live Dual 406V/229V Metering Setup',
    caption:
      'Detailed internal DC terminal termination on a Solis hybrid inverter connected with heavy orange battery cables to a Zing lithium bank, CHNT DB, and dual 3-phase digital protection meters.',
    src: UPLOADED_MEDIA.solisZingWiringInProgress,
    alt: 'Solis hybrid inverter wiring in progress with orange DC cables to Zing battery and live 406V/229V digital meters',
    bgTone: 'dark',
  },
  {
    id: 'team-lead-rooftop-inspection',
    code: 'Team Work · 10',
    category: 'Team in Action',
    location: 'Karachi · Structural QA',
    title: 'Site Engineer Inspecting Elevated Rooftop Canopy Anchoring & Alignment',
    caption:
      'Field engineer inspecting painted structural columns, concrete footing pads, purlin welds, and bifacial module string cabling beneath the completed Karachi terrace structure.',
    src: UPLOADED_MEDIA.teamLeadRooftopInspection,
    alt: 'SYNSOLARISE engineer inspecting elevated rooftop steel solar framing and concrete pad anchoring in Karachi',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-team-leveling-staging',
    code: 'Team Work · 11',
    category: 'Team in Action',
    location: 'Karachi · Pre-Install Prep',
    title: 'Technician Aligning 4× GoodWe Battery Towers & Conduit Layout',
    caption:
      'On-site pre-installation quality check with spirit level, conduit pipes, and four unboxed GoodWe lithium cabinets staged along the veranda before room mounting.',
    src: UPLOADED_MEDIA.goodweTeamLevelingStaging,
    alt: 'SYNSOLARISE technician checking spirit level alignment on four GoodWe lithium towers before indoor mounting',
    bgTone: 'dark',
  },

  // === Elevated Rooftop Structures & Cabling ===
  {
    id: 'rooftop-dual-bay-steel-array',
    code: 'Rooftop · 12',
    category: 'Rooftop Structures',
    location: 'Karachi · Multi-Bay Frame',
    title: 'Multi-Bay Elevated Bifacial Solar Canopy & Overhead Cable Tray',
    caption:
      'Dual-bay elevated steel structure spanning the rooftop terrace with bridged DC cable ladder tray and full clear walking height below the panels.',
    src: UPLOADED_MEDIA.rooftopDualBaySteelArray,
    alt: 'Multi-bay elevated bifacial solar rooftop structure with bridged steel cable tray in Karachi',
    bgTone: 'dark',
  },
  {
    id: 'rooftop-concrete-footings-structure',
    code: 'Rooftop · 13',
    category: 'Rooftop Structures',
    location: 'Karachi · Civil Footings',
    title: 'Heavy-Gauge Round Steel Columns & Sealed Concrete Pedestal Pads',
    caption:
      'Engineered vertical round steel pillars embedded in concrete terrace blocks supporting wind-rated elevated photovoltaic rows without roof leakage.',
    src: UPLOADED_MEDIA.rooftopConcreteFootingsStructure,
    alt: 'Elevated solar steel columns anchored into sealed concrete pedestal blocks on tiled Karachi roof',
    bgTone: 'dark',
  },

  // === GoodWe Multi-Angle & Unboxing Archive ===
  {
    id: 'goodwe-triple-battery-wide',
    code: 'GoodWe ESS · 14',
    category: 'GoodWe & Zing ESS',
    location: 'Karachi · Wide Alcove',
    title: 'GoodWe Triple-Battery Feature Wall — Full Alcove & Protection Perspective',
    caption:
      'Wide architectural view showcasing the symmetrical triple GoodWe lithium bank, backlit central inverter, twin AFO fire balls, isolator enclosure, and main AC/DC DB.',
    src: UPLOADED_MEDIA.goodweTripleBatteryWide,
    alt: 'Wide architectural view of GoodWe hybrid inverter, three GoodWe lithium towers, twin AFO fire balls, and DBs',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-quad-staging-veranda',
    code: 'GoodWe ESS · 15',
    category: 'GoodWe & Zing ESS',
    location: 'Karachi · Site Staging',
    title: 'Four GoodWe Floor-Standing Lithium Towers Staged with Toolkits',
    caption:
      'Synchronized quartet of GoodWe lithium towers prepared with DC junction terminals, mounting kits, and copper cabling prior to parallel bank commissioning.',
    src: UPLOADED_MEDIA.goodweQuadStagingVeranda,
    alt: 'Four GoodWe lithium towers lined up on client veranda with toolkits and cabling for installation',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-unboxing-cartons',
    code: 'GoodWe ESS · 16',
    category: 'GoodWe & Zing ESS',
    location: 'Karachi · Unboxing Check',
    title: 'Genuine Factory-Sealed GoodWe Lithium Cartons Unboxed On-Site',
    caption:
      'Brand-new GoodWe storage cabinets unpacked directly from serialized factory cartons with heavy-duty side lifting bars fitted for safe placement.',
    src: UPLOADED_MEDIA.goodweUnboxingCartons,
    alt: 'Serialized factory GoodWe cartons unboxed on-site beside twin GoodWe lithium storage units',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-twin-preinstall',
    code: 'GoodWe ESS · 17',
    category: 'GoodWe & Zing ESS',
    location: 'Karachi · Site Inspection',
    title: 'Twin GoodWe Storage Units Prepared Beside Conduit Pipes',
    caption:
      'Side-by-side inspection of GoodWe lithium battery serial labels and circular status displays ahead of UPVC conduit routing.',
    src: UPLOADED_MEDIA.goodweTwinPreinstall,
    alt: 'Two GoodWe lithium storage units staged outdoors beside solar conduit pipes',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-single-inspection',
    code: 'GoodWe ESS · 18',
    category: 'GoodWe & Zing ESS',
    location: 'Karachi · Unit Inspection',
    title: 'GoodWe Smart Energy Tower — Front Display & Lifting Handle Check',
    caption:
      'Detailed physical check of GoodWe front status display and removable carry handles before moving into the indoor utility room.',
    src: UPLOADED_MEDIA.goodweSingleInspection,
    alt: 'Front inspection view of GoodWe lithium tower with circular status indicator and carry handles',
    bgTone: 'dark',
  },
  {
    id: 'goodwe-tower-handles-prep',
    code: 'GoodWe ESS · 19',
    category: 'GoodWe & Zing ESS',
    location: 'Karachi · Team Handling',
    title: 'GoodWe Lithium Tower Ready for Utility Room Placement',
    caption:
      'Protected GoodWe storage cabinet checked on-site by the SYNSOLARISE team before final electrical termination.',
    src: UPLOADED_MEDIA.goodweTowerHandlesPrep,
    alt: 'GoodWe lithium battery tower staged on garden terrace before installation',
    bgTone: 'dark',
  },

  // === Posters, 6-Step Guide & Brand ===
  {
    id: 'site-completed-poster',
    code: 'Showcase · 20',
    category: 'Guides & Brand',
    location: 'Residential EPC Package',
    title: 'Site Completed — 12 Solar Panels & iTel 6.6 kW Hybrid + 10 kW Li-Ion',
    caption:
      'Turnkey residential solar showcase highlighting galvanized L2 rooftop framing, iTel IP66 6.6 kW Sparta inverter, and 10 kW lithium storage.',
    src: UPLOADED_MEDIA.siteCompletedPoster,
    alt: 'SYNSOLARISE Site Completed poster with 12 solar panels on L2 frame, iTel IP66 6.6 kW inverter, and 10 kW lithium battery',
    bgTone: 'dark',
  },
  {
    id: 'step-by-step-guide-poster',
    code: 'Guide · 21',
    category: 'Guides & Brand',
    location: 'EPC SOP Standard',
    title: 'Professional Solar Installation — 6-Step Field Execution Guide',
    caption:
      'Standardized 6-stage checklist: Inverter Unboxing, Panel Fitting, Battery Unboxing, Battery Fitting, AC/DC Wiring & Testing, and Final Handover.',
    src: UPLOADED_MEDIA.stepByStepPoster,
    alt: 'SYNSOLARISE 6-step professional solar installation guide poster',
    bgTone: 'dark',
  },
  {
    id: 'official-brand-crest',
    code: 'Brand Crest · 22',
    category: 'Guides & Brand',
    location: 'SYNSOLARISE Identity',
    title: 'SYNSOLARISE — Future is Solar Official Crest',
    caption:
      'Official brand mark uniting radiant sunburst energy, twin eco leaves, and dual solar photovoltaic wings synced across the entire site theme.',
    src: UPLOADED_MEDIA.officialLogo,
    alt: 'Official SYNSOLARISE Future is Solar emblem logo',
    bgTone: 'light',
  },
];

const BEST_SHOWCASE_PICTURES = UPLOADED_PICTURES.filter((p) => p.isBest);

const AUTO_SLIDE_WORKS = UPLOADED_PICTURES.filter(
  (p) => p.isBest || p.category === 'Team in Action' || p.category === 'Rooftop Structures'
);

interface UploadedGalleryShowcaseProps {
  onOpenSiteUpload: () => void;
  onRequestQuote: () => void;
}

export function UploadedGalleryShowcase({
  onOpenSiteUpload,
  onRequestQuote,
}: UploadedGalleryShowcaseProps) {
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInViewport(galleryRef, '120px 0px 120px 0px');
  const prefersReducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<GalleryFilterCategory>('All Works');
  const [lightboxId, setLightboxId] = useState<string | null>(null);

  const [workSlideIdx, setWorkSlideIdx] = useState(0);
  const [workSlideDir, setWorkSlideDir] = useState<1 | -1>(1);
  const [isAutoSlidePlaying, setIsAutoSlidePlaying] = useState(true);
  const [isSliderHovered, setIsSliderHovered] = useState(false);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      !isAutoSlidePlaying ||
      isSliderHovered ||
      !isInView ||
      Boolean(lightboxId)
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setWorkSlideDir(1);
      setWorkSlideIdx((prev) => (prev + 1) % AUTO_SLIDE_WORKS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isAutoSlidePlaying, isSliderHovered, isInView, lightboxId]);

  const activeWorkSlide = AUTO_SLIDE_WORKS[workSlideIdx] ?? AUTO_SLIDE_WORKS[0];

  const stepWorkSlide = (delta: number) => {
    setWorkSlideDir(delta >= 0 ? 1 : -1);
    setWorkSlideIdx(
      (prev) => (prev + delta + AUTO_SLIDE_WORKS.length) % AUTO_SLIDE_WORKS.length
    );
  };

  const filteredPictures = useMemo(() => {
    if (activeFilter === 'All Works') return UPLOADED_PICTURES;
    if (activeFilter === 'Best Showcase') return BEST_SHOWCASE_PICTURES;
    return UPLOADED_PICTURES.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const activeLightboxIndex = useMemo(() => {
    if (!lightboxId) return -1;
    return UPLOADED_PICTURES.findIndex((item) => item.id === lightboxId);
  }, [lightboxId]);

  const activeLightboxItem =
    activeLightboxIndex >= 0 ? UPLOADED_PICTURES[activeLightboxIndex] : null;

  const stepLightbox = (delta: number) => {
    setLightboxId((prevId) => {
      const idx = prevId
        ? UPLOADED_PICTURES.findIndex((item) => item.id === prevId)
        : 0;
      const safeIdx = idx >= 0 ? idx : 0;
      const nextIdx =
        (safeIdx + delta + UPLOADED_PICTURES.length) % UPLOADED_PICTURES.length;
      return UPLOADED_PICTURES[nextIdx].id;
    });
  };

  useEffect(() => {
    if (!lightboxId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxId]);

  const featuredLead = BEST_SHOWCASE_PICTURES[0];
  const featuredSecond = BEST_SHOWCASE_PICTURES[1];
  const featuredThird = BEST_SHOWCASE_PICTURES[2];
  const featuredFourth = BEST_SHOWCASE_PICTURES[3];
  const featuredFifth = BEST_SHOWCASE_PICTURES[4];

  return (
    <div ref={galleryRef} id="synsolarise-gallery" className="mb-12 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-sky-400/20">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
            <Sparkles className="w-3.5 h-3.5 text-[#F97316] dark:text-[#FACC15]" aria-hidden="true" />
            SYNSOLARISE Team Works · {UPLOADED_PICTURES.length} Real Field Photos &amp; Guides
          </span>
          <h3
            className="font-display text-2xl sm:text-3xl font-bold text-[#061A40] dark:text-white mt-1"
            style={{ textWrap: 'balance' }}
          >
            Best Completed Installations &amp; Team Work Gallery
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSiteUpload}
            className="btn-solar-primary inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-100 shrink-0" aria-hidden="true" />
            <span>Upload More Site Photos</span>
          </button>

          <button
            type="button"
            onClick={onRequestQuote}
            className="btn-solar-amber inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[42px] rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#061A40] shrink-0" aria-hidden="true" />
            <span>Book Similar Installation</span>
          </button>
        </div>
      </div>

      {/* AUTOMATIC SLIDING SHOWCASE: Real SYNSOLARISE Site Works & Team Photos */}
      <div
        onMouseEnter={() => setIsSliderHovered(true)}
        onMouseLeave={() => setIsSliderHovered(false)}
        className="card-surface-dark-gradient rounded-2xl border border-sky-400/35 overflow-hidden text-white shadow-lg"
      >
        <div className="px-4 sm:px-6 py-3 bg-[#051026]/90 border-b border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300 tabular-nums">
              Live Works Slideshow · {String(workSlideIdx + 1).padStart(2, '0')} /{' '}
              {String(AUTO_SLIDE_WORKS.length).padStart(2, '0')}
            </span>
            <span className="hidden md:inline text-xs text-sky-200/80">
              Automatic transmission of completed SYNSOLARISE installations
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsAutoSlidePlaying((prev) => !prev)}
              className="btn-glass-dark inline-flex items-center gap-1.5 px-3 h-8 rounded-full font-mono text-xs font-semibold cursor-pointer"
            >
              {isAutoSlidePlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>Pause Auto</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Play Auto</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => stepWorkSlide(-1)}
              aria-label="Previous work slide"
              className="btn-glass-dark inline-flex items-center gap-1 px-3 h-8 rounded-full text-xs font-semibold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              onClick={() => stepWorkSlide(1)}
              aria-label="Next work slide"
              className="btn-glass-dark inline-flex items-center gap-1 px-3 h-8 rounded-full text-xs font-semibold cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative h-[270px] sm:h-[360px] bg-[#040C18] overflow-hidden">
            <AnimatePresence mode="wait" custom={workSlideDir}>
              <motion.div
                key={activeWorkSlide.id}
                custom={workSlideDir}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, x: workSlideDir * 56 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, x: -workSlideDir * 56 }
                }
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="relative w-full h-full"
              >
                <img
                  src={activeWorkSlide.src}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                />
                <ResilientImage
                  key={activeWorkSlide.src}
                  src={activeWorkSlide.src}
                  alt={activeWorkSlide.alt}
                  fallbackTitle={activeWorkSlide.title}
                  className="relative z-10 w-full h-full object-contain p-2"
                />
                <button
                  type="button"
                  onClick={() => setLightboxId(activeWorkSlide.id)}
                  aria-label={`Enlarge ${activeWorkSlide.title}`}
                  className="btn-glass-dark absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Full View</span>
                </button>
                <span className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-[#051026]/88 backdrop-blur-sm border border-emerald-400/40 font-mono text-[11px] font-bold text-emerald-300">
                  {activeWorkSlide.code}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-white/15">
            <div className="space-y-2.5">
              <p className="font-mono text-xs font-semibold text-amber-300">
                {activeWorkSlide.category} · {activeWorkSlide.location}
              </p>
              <h4 className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                {activeWorkSlide.title}
              </h4>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {activeWorkSlide.caption}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {AUTO_SLIDE_WORKS.map((slideItem, idx) => (
                  <button
                    key={slideItem.id}
                    type="button"
                    aria-label={`Jump to work slide ${idx + 1}: ${slideItem.title}`}
                    onClick={() => {
                      setWorkSlideDir(idx >= workSlideIdx ? 1 : -1);
                      setWorkSlideIdx(idx);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === workSlideIdx
                        ? 'w-6 bg-amber-300'
                        : 'w-2 bg-white/25 hover:bg-white/55'
                    }`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/15">
                <button
                  type="button"
                  onClick={() => setLightboxId(activeWorkSlide.id)}
                  className="btn-cobalt-glow inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full text-xs font-bold cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect Work Photo</span>
                </button>
                <a
                  href={`${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
                    `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), I saw "${activeWorkSlide.title}" in your Works Slideshow and would like a quotation.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-premium inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full text-xs font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Quote This Setup</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION A: CURATED BEST PICTURES BENTO SPOTLIGHT */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#061A40] dark:text-sky-300">
            <Award className="w-4 h-4 text-[#F97316] dark:text-[#FACC15]" aria-hidden="true" />
            <span>Featured Best Pictures · Handpicked SYNSOLARISE Sites</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any showcase photo to inspect full resolution
          </span>
        </div>

        {/* Bento Top Row: Flagship GoodWe + AFO Wall (7 cols) | Dual Active GoodWe & Zing 10kW Stack (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <RafScrollReveal distance={16} staggerIndex={0} className="lg:col-span-7 flex">
            <article className="card-surface-gradient card-interactive-lift w-full rounded-2xl border border-slate-200 dark:border-sky-400/25 overflow-hidden flex flex-col justify-between">
              <div className="relative aspect-[4/3] w-full bg-[#051026] overflow-hidden group">
                <img
                  src={featuredLead.src}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                />
                <ResilientImage
                  src={featuredLead.src}
                  alt={featuredLead.alt}
                  fallbackTitle={featuredLead.title}
                  className="relative z-10 w-full h-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none z-10" />
                <button
                  type="button"
                  onClick={() => setLightboxId(featuredLead.id)}
                  aria-label={`Enlarge ${featuredLead.title}`}
                  className="btn-glass-dark absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Enlarge
                </button>
                <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between gap-2 text-xs text-white/95">
                  <span className="font-mono font-semibold text-[#FACC15]">
                    {featuredLead.code} · {featuredLead.location}
                  </span>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {featuredLead.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredLead.location}</span>
                </div>
                <h4 className="font-display text-base sm:text-xl font-bold text-[#061A40] dark:text-white leading-snug">
                  {featuredLead.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {featuredLead.caption}
                </p>
              </div>
            </article>
          </RafScrollReveal>

          <RafScrollReveal distance={16} staggerIndex={1} className="lg:col-span-5 flex flex-col gap-5">
            {[featuredSecond, featuredThird].map((item) => (
              <article
                key={item.id}
                className="card-surface-gradient card-interactive-lift flex-1 rounded-2xl border border-slate-200 dark:border-sky-400/25 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
              >
                <div className="relative sm:col-span-5 min-h-[190px] bg-[#051026] overflow-hidden group">
                  <img
                    src={item.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                  />
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    fallbackTitle={item.title}
                    className="relative z-10 w-full h-full object-contain p-1 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxId(item.id)}
                    aria-label={`Enlarge ${item.title}`}
                    className="btn-glass-dark absolute top-2.5 right-2.5 z-20 inline-flex items-center justify-center w-8 h-8 rounded-full cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="sm:col-span-7 p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-[#0052CC] dark:text-sky-300">
                        {item.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.location}</span>
                    </div>
                    <h4 className="font-display text-sm sm:text-base font-bold text-[#061A40] dark:text-white mt-1 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-3 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-sky-400/15 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setLightboxId(item.id)}
                      className="text-xs font-semibold text-[#0052CC] dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      Inspect Photo
                    </button>
                    <a
                      href={`${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
                        `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), I saw "${item.title}" in your Best Gallery and would like installation details.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      Ask Price
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </RafScrollReveal>
        </div>

        {/* Bento Second Row: Solis + 11-Module Pylontech (4 cols) | Elevated Rooftop Canopy (4 cols) | 30s Direct Field Video (4 cols) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {[featuredFourth, featuredFifth].map((item, idx) => (
            <RafScrollReveal key={item.id} distance={16} staggerIndex={idx + 2} className="flex">
              <article className="card-surface-gradient card-interactive-lift w-full rounded-2xl border border-slate-200 dark:border-sky-400/25 overflow-hidden flex flex-col justify-between">
                <div className="relative aspect-[4/3] w-full bg-[#051026] overflow-hidden group">
                  <img
                    src={item.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35 pointer-events-none"
                  />
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    fallbackTitle={item.title}
                    className="relative z-10 w-full h-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxId(item.id)}
                    aria-label={`Enlarge ${item.title}`}
                    className="btn-glass-dark absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Enlarge
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                      {item.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.location}</span>
                  </div>
                  <h4 className="font-display text-sm sm:text-base font-bold text-[#061A40] dark:text-white mt-1 leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </article>
            </RafScrollReveal>
          ))}

          {/* 30-Sec Site Walkthrough Video Player */}
          <RafScrollReveal distance={16} staggerIndex={4} className="flex">
            <article className="card-surface-dark-gradient card-interactive-lift w-full rounded-2xl border border-sky-400/30 overflow-hidden text-white flex flex-col justify-between">
              <div className="relative aspect-[4/3] w-full bg-[#040C18]">
                <video
                  src={UPLOADED_MEDIA.promoVideo}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="SYNSOLARISE 30-second high-voltage solar installation promo video"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FACC15]">
                    <Film className="w-3.5 h-3.5" aria-hidden="true" />
                    Field Walkthrough · 30s Video
                  </span>
                  <h4 className="font-display text-sm font-bold text-white truncate mt-0.5">
                    Dual 50 kW HV &amp; 11 Pylontech ESS
                  </h4>
                  <p className="text-[11px] text-sky-100/80 truncate mt-0.5">
                    Parallel HV commissioning &amp; MCCB protection
                  </p>
                </div>
                <a
                  href={COMPANY_INFO.youtubeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-crimson-glow inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0"
                >
                  YouTube
                </a>
              </div>
            </article>
          </RafScrollReveal>
        </div>
      </div>

      {/* SECTION B: COMPLETE SYNSOLARISE TEAM WORKS FILTERABLE GALLERY */}
      <div className="pt-4 border-t border-slate-200 dark:border-sky-400/20 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="icon-frame-cobalt w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0">
              <Images className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h4 className="font-display text-lg sm:text-xl font-bold text-[#061A40] dark:text-white">
                Complete SYNSOLARISE Team Works Archive
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Showing {filteredPictures.length} of {UPLOADED_PICTURES.length} arranged site photos, team commissioning shots &amp; guides
              </p>
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter SYNSOLARISE gallery photos"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-[#0B1F3A] border border-slate-200 dark:border-sky-400/25 rounded-xl"
          >
            {GALLERY_FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              const count =
                tab === 'All Works'
                  ? UPLOADED_PICTURES.length
                  : tab === 'Best Showcase'
                  ? BEST_SHOWCASE_PICTURES.length
                  : UPLOADED_PICTURES.filter((p) => p.category === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={`interactive-tile-lift px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] dark:focus-visible:ring-sky-400 ${
                    isActive
                      ? 'bg-[#061A40] text-white dark:bg-[#0052CC] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#061A40] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#10294D]'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Organized Photography Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPictures.map((item, idx) => (
            <motion.article
              key={item.id}
              layout
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.18) }}
              className="card-surface-gradient card-interactive-lift rounded-2xl border border-slate-200 dark:border-sky-400/25 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden group ${
                    item.bgTone === 'light' ? 'bg-white' : 'bg-[#051026]'
                  }`}
                >
                  {item.bgTone === 'dark' && (
                    <img
                      src={item.src}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-30 pointer-events-none"
                    />
                  )}
                  <ResilientImage
                    src={item.src}
                    alt={item.alt}
                    fallbackTitle={item.title}
                    className={`relative z-10 w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03] ${
                      item.bgTone === 'light' ? 'p-4' : 'p-1.5'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxId(item.id)}
                    aria-label={`Enlarge ${item.title}`}
                    className="btn-glass-dark absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                    View
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span
                      className={`font-mono font-semibold ${
                        item.isBest
                          ? 'text-[#EA580C] dark:text-[#FACC15]'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {item.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.location}</span>
                  </div>

                  <h5 className="font-display text-sm sm:text-base font-bold text-[#061A40] dark:text-white mt-1 leading-snug">
                    {item.title}
                  </h5>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-100 dark:border-sky-400/15 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setLightboxId(item.id)}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0052CC] dark:text-sky-300 hover:underline cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Enlarge Photo
                </button>

                <a
                  href={`${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
                    `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), I saw "${item.title}" in your field gallery and would like a quotation for a similar setup.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Ask Similar
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Lightbox Viewer for All 22 Uploaded Pictures */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="uploaded-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#051026]/88 backdrop-blur-sm"
          onClick={() => setLightboxId(null)}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="card-surface-gradient border border-sky-400/35 rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-400/20 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0052CC] dark:text-sky-300">
                  <span className="font-bold">{activeLightboxItem.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLightboxItem.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLightboxItem.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    {activeLightboxIndex + 1} / {UPLOADED_PICTURES.length}
                  </span>
                </div>
                <h4
                  id="uploaded-lightbox-title"
                  className="font-display text-lg sm:text-xl font-bold text-[#061A40] dark:text-white mt-0.5"
                >
                  {activeLightboxItem.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setLightboxId(null)}
                aria-label="Close picture viewer"
                className="btn-glass-premium w-9 h-9 rounded-full inline-flex items-center justify-center text-[#061A40] dark:text-white shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div
                className={`rounded-xl overflow-hidden border border-slate-200 dark:border-sky-400/25 flex items-center justify-center ${
                  activeLightboxItem.bgTone === 'light'
                    ? 'bg-white p-6'
                    : 'bg-[#051026] p-2'
                }`}
              >
                <ResilientImage
                  key={activeLightboxItem.src}
                  src={activeLightboxItem.src}
                  alt={activeLightboxItem.alt}
                  fallbackTitle={activeLightboxItem.title}
                  className="w-full max-h-[540px] object-contain"
                />
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeLightboxItem.caption}
              </p>

              <div className="pt-3 border-t border-slate-200 dark:border-sky-400/20 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    className="btn-glass-premium inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#061A40] dark:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    className="btn-glass-premium inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#061A40] dark:text-white cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxId(null);
                      onRequestQuote();
                    }}
                    className="btn-cobalt-glow inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                  >
                    Request Quote
                  </button>
                  <a
                    href={`${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
                      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}), I saw "${activeLightboxItem.title}" on your website and would like installation details.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
