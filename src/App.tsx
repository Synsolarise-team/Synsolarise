/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Factory,
  FileSpreadsheet,
  FolderKanban,
  HelpCircle,
  Home,
  Mail,
  MapPin,
  Minus,
  Phone,
  PlayCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Upload,
  Wrench,
  Youtube,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Navbar,
  type InfoCategoryId,
  type PrimarySection,
  type ThemeMode,
} from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SolarWorkflowAnimationSection } from './components/SolarWorkflowAnimationSection';
import { ServicesSection } from './components/ServicesSection';
import { InvertersBatteriesSection } from './components/InvertersBatteriesSection';
import { LoadCalculatorSection } from './components/LoadCalculatorSection';
import { AccessoriesCatalog } from './components/AccessoriesCatalog';
import { BrandsAndAboutSection } from './components/BrandsAndAboutSection';
import { FaqSection } from './components/FaqSection';
import { ProjectsSection } from './components/ProjectsSection';
import { QuotationsPackagesSection } from './components/QuotationsPackagesSection';
import { SitePictureUploadSection } from './components/SitePictureUploadSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { WorkVideosSection } from './components/WorkVideosSection';
import { SynsolariseMapSection } from './components/SynsolariseMapSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { CookieBanner } from './components/CookieBanner';
import { ResilientImage } from './components/ResilientImage';
import { UploadedGalleryShowcase } from './components/UploadedGalleryShowcase';
import {
  RafScrollParallax,
  RafScrollProgressBar,
  RafScrollReveal,
} from './components/RafScrollMotion';
import { rafScrollToElement } from './utils/rafScroll';
import {
  COMPANY_INFO,
  INVERTERS_BATTERIES_CATALOG,
  PROJECT_CASES,
  SOLAR_SERVICES,
  UPLOADED_MEDIA,
  type InverterBatteryProduct,
  type SectorId,
} from './data/synsolariseData';

const THEME_STORAGE_KEY = 'synsolarise_theme';
const PENDING_LOAD_QUOTE_KEY = 'synsolarise_pending_load_quote';

interface PendingLoadQuotePayload {
  equipmentIds: string[];
  loadSummary: string;
}

const SECTOR_OPTIONS: {
  id: SectorId;
  label: string;
  range: string;
  summary: string;
  icon: typeof Home;
}[] = [
  {
    id: 'residential',
    label: 'Residential',
    range: '3 kW – 15 kW + iTel & GoodWe',
    summary: 'Home hybrid & battery backup systems, Smart L2 arrays, zero outage comfort.',
    icon: Home,
  },
  {
    id: 'commercial',
    label: 'Commercial',
    range: '15 kW – 50 kW IP66 3-Phase',
    summary: 'Clinics, offices, plazas & retail daytime tariff cut + DG/HV parallel sync.',
    icon: Building2,
  },
  {
    id: 'industrial',
    label: 'Industrial',
    range: '50 kW – 125+ kW HV ESS',
    summary: 'Factory floor high-voltage GoodWe, Solis & Sungrow turnkey engineering.',
    icon: Factory,
  },
];

const INFO_CATEGORY_META: {
  id: InfoCategoryId;
  label: string;
  subtitle: string;
  icon: typeof Briefcase;
  thumbSrc: string;
  thumbAlt: string;
}[] = [
  {
    id: 'site-upload',
    label: 'Site Photo Uploads',
    subtitle: 'Open photo upload interface & Synsolarise gallery',
    icon: Camera,
    thumbSrc: UPLOADED_MEDIA.onsiteInverterTeam,
    thumbAlt: 'Actual Synsolarise field installation team photo',
  },
  {
    id: 'services',
    label: 'Services',
    subtitle: 'On-grid, hybrid, zero export & HV commissioning',
    icon: Briefcase,
    thumbSrc: UPLOADED_MEDIA.siteCompletedPoster,
    thumbAlt: 'Completed solar installation EPC site view',
  },
  {
    id: 'accessories',
    label: 'Site Req & Accessories',
    subtitle: 'AC/DC wiring, breakers, SPD & fire safety equipment',
    icon: Wrench,
    thumbSrc: '/assets/products/coretech-pv8000.jpg',
    thumbAlt: 'Solar AC and DC protection and inverter switchgear',
  },
  {
    id: 'quotations',
    label: 'Turnkey Quotations',
    subtitle: 'Scanned BOQ columns (2.5–15 kW) & 6-step guide',
    icon: FileSpreadsheet,
    thumbSrc: UPLOADED_MEDIA.stepByStepPoster,
    thumbAlt: 'Synsolarise 6-step field engineering guide',
  },
  {
    id: 'projects',
    label: 'Completed Projects',
    subtitle: 'Residential, commercial & industrial deployments',
    icon: FolderKanban,
    thumbSrc: '/assets/products/solar-panel-hero.jpg',
    thumbAlt: 'Tier-1 solar panel array deployment',
  },
  {
    id: 'videos',
    label: 'Work Videos',
    subtitle: 'YouTube @synsolarise & site installation clips',
    icon: Youtube,
    thumbSrc: '/assets/products/solis-15kw-3p.png',
    thumbAlt: 'Three-phase Solis commercial installation unit',
  },
  {
    id: 'reviews',
    label: 'Client Reviews',
    subtitle: 'Verified client ratings & review submission',
    icon: Star,
    thumbSrc: '/assets/products/goodwe-6kw-es.png',
    thumbAlt: 'GoodWe hybrid solar installation feedback',
  },
  {
    id: 'about',
    label: 'Brands & About',
    subtitle: 'GoodWe, Solis, Sungrow, iTel & Pylontech partners',
    icon: ShieldCheck,
    thumbSrc: UPLOADED_MEDIA.officialLogo,
    thumbAlt: 'Official SYNSOLARISE crest logo',
  },
  {
    id: 'location-map',
    label: 'Google Map & Location',
    subtitle: 'Find Synsolarise & pin solar survey sites',
    icon: MapPin,
    thumbSrc: '/assets/products/sungrow-10kw.png',
    thumbAlt: 'Synsolarise Karachi office & dispatch hub',
  },
  {
    id: 'faq',
    label: 'FAQs',
    subtitle: 'System sizing, net-metering & maintenance Q&A',
    icon: HelpCircle,
    thumbSrc: '/assets/products/itel-6kw-sparta.png',
    thumbAlt: 'Hybrid inverter sizing and net-metering Q&A',
  },
  {
    id: 'contact',
    label: 'Contact Desk',
    subtitle: 'Site survey, quote brief & WhatsApp consultation',
    icon: Mail,
    thumbSrc: '/assets/products/pylontech-16kwh-fidus.jpg',
    thumbAlt: 'Synsolarise engineering consultation desk',
  },
  {
    id: 'solar-animation',
    label: 'Live Power Controls',
    subtitle: 'Jump to interactive rooftop & grid power simulation',
    icon: PlayCircle,
    thumbSrc: '/assets/products/dyness-powerbrick.png',
    thumbAlt: 'Live battery and grid power simulation unit',
  },
];

export default function App() {
  const prefersReducedMotion = useReducedMotion();

  const [isCalculatorView] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('view') === 'load-calculator';
    } catch {
      return false;
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // Buying Section starts open so clients immediately see listed products, image previews & Add to Cart
  const [primarySection, setPrimarySection] = useState<PrimarySection>('store');
  const [isBuyingExpanded, setIsBuyingExpanded] = useState<boolean>(true);
  const [activeInfoCategory, setActiveInfoCategory] = useState<InfoCategoryId>('services');
  const [isInfoCategoryOpen, setIsInfoCategoryOpen] = useState<boolean>(true);
  const [isRemainingCategoriesOpen, setIsRemainingCategoriesOpen] = useState<boolean>(true);
  const [siteUploadSignal, setSiteUploadSignal] = useState<number>(0);

  // Interactive Shopping Cart state (id -> qty)
  const [cartItems, setCartItems] = useState<Record<string, number>>({});
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);

  // Quote & inquiry context state
  const [selectedSector, setSelectedSector] = useState<SectorId>('residential');
  const [selectedServiceTitle, setSelectedServiceTitle] = useState<string>(
    SOLAR_SERVICES[0].title
  );
  const [selectedEquipmentIds, setSelectedEquipmentIds] = useState<string[]>([]);
  const [customDemandNote, setCustomDemandNote] = useState<string>('');
  const [selectedAccessoryIds, setSelectedAccessoryIds] = useState<string[]>([]);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  // Highlighted Completed Site showcase projects with clean still images
  const recentCompletedProjects = useMemo(
    () =>
      PROJECT_CASES.filter((project) =>
        project.media.some((item) => item.type === 'image')
      ).slice(0, 4),
    []
  );

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Hydrate pending quote payload when returning from standalone ?view=load-calculator tab
  useEffect(() => {
    if (isCalculatorView) return;
    try {
      const raw = window.localStorage.getItem(PENDING_LOAD_QUOTE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PendingLoadQuotePayload>;
      if (Array.isArray(parsed.equipmentIds) && parsed.equipmentIds.length > 0) {
        const cleanIds = parsed.equipmentIds.filter(
          (id): id is string => typeof id === 'string' && id.length > 0
        );
        setSelectedEquipmentIds((prev) => Array.from(new Set([...prev, ...cleanIds])));
        setCartItems((prev) => {
          const next = { ...prev };
          for (const id of cleanIds) {
            next[id] = Math.max(1, next[id] ?? 0);
          }
          return next;
        });
      }
      if (typeof parsed.loadSummary === 'string' && parsed.loadSummary.trim().length > 0) {
        setCustomDemandNote(parsed.loadSummary.trim());
      }
      setSelectedSector('residential');
      setSelectedServiceTitle('Hybrid Solar Systems');
      setPrimarySection('our-info');
      setActiveInfoCategory('contact');
      setIsInfoCategoryOpen(true);
      window.localStorage.removeItem(PENDING_LOAD_QUOTE_KEY);

      window.setTimeout(() => {
        rafScrollToElement('our-information', { durationMs: 720 });
      }, 180);
    } catch {
      // Ignore malformed storage payload
    }
  }, [isCalculatorView]);

  const totalCartUnits = useMemo(
    () => Object.values(cartItems).reduce((sum, qty) => sum + (qty > 0 ? qty : 0), 0),
    [cartItems]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const scrollToElement = (id: string) => {
    window.setTimeout(() => {
      rafScrollToElement(id, { durationMs: 680 });
    }, 60);
  };

  const handleOpenStore = (openDrawer = false) => {
    setPrimarySection('store');
    setIsBuyingExpanded(true);
    if (openDrawer) {
      setIsCartDrawerOpen(true);
    }
    scrollToElement('buying-section');
  };

  const handleOpenInfoCategory = (cat: InfoCategoryId) => {
    if (cat === 'solar-animation') {
      scrollToElement('solar-flow');
      return;
    }
    setPrimarySection('our-info');
    setActiveInfoCategory(cat);
    setIsInfoCategoryOpen(true);
    if (cat === 'site-upload') {
      setSiteUploadSignal((prev) => prev + 1);
      window.setTimeout(() => {
        rafScrollToElement('synsolarise-site-photo-upload-form', { durationMs: 680 });
      }, 140);
    } else {
      scrollToElement('our-information');
    }
  };

  const handleToggleInfoCategory = (cat: InfoCategoryId) => {
    if (cat === 'solar-animation') {
      scrollToElement('solar-flow');
      return;
    }
    if (cat === 'site-upload') {
      setActiveInfoCategory('site-upload');
      setIsInfoCategoryOpen(true);
      setSiteUploadSignal((prev) => prev + 1);
      window.setTimeout(() => {
        rafScrollToElement('synsolarise-site-photo-upload-form', { durationMs: 620 });
      }, 120);
      return;
    }
    if (activeInfoCategory === cat) {
      setIsInfoCategoryOpen((prev) => !prev);
    } else {
      setActiveInfoCategory(cat);
      setIsInfoCategoryOpen(true);
    }
  };

  // Shopping Cart & Direct Purchase mutations
  const handleAddToCart = (id: string) => {
    setCartItems((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) + 1,
    }));
  };

  const handleBuyNow = (id: string) => {
    setCartItems((prev) => ({
      ...prev,
      [id]: Math.max(1, prev[id] ?? 0),
    }));
    setPrimarySection('store');
    setIsBuyingExpanded(true);
    setIsCartDrawerOpen(true);
  };

  const handleUpdateCartQty = (id: string, qty: number) => {
    setCartItems((prev) => {
      if (qty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: qty };
    });
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleClearCart = () => {
    setCartItems({});
  };

  const handleSyncCartToQuote = () => {
    const ids = Object.keys(cartItems).filter((id) => cartItems[id] > 0);
    setSelectedEquipmentIds((prev) => Array.from(new Set([...prev, ...ids])));
    handleOpenInfoCategory('contact');
  };

  const handleInquireEquipment = (product: InverterBatteryProduct) => {
    setSelectedEquipmentIds((prev) =>
      prev.includes(product.id) ? prev : [...prev, product.id]
    );
    if (product.type === 'Batteries') {
      setSelectedServiceTitle(
        product.voltagePlatform === 'HV'
          ? 'High Voltage Battery Solutions'
          : 'Hybrid Solar Systems'
      );
    } else {
      setSelectedServiceTitle('Hybrid Solar Systems');
    }
    handleOpenInfoCategory('contact');
  };

  const handleRequestCustomDemand = (demandSummary: string) => {
    setCustomDemandNote(demandSummary);
    setSelectedServiceTitle('Hybrid Solar Systems');
    handleOpenInfoCategory('contact');
  };

  const handleApplyInlineLoadCalculation = (
    recommendedIds: string[],
    loadSummary: string
  ) => {
    const cleanIds = recommendedIds.filter((id) => typeof id === 'string' && id.length > 0);
    if (cleanIds.length > 0) {
      setSelectedEquipmentIds((prev) => Array.from(new Set([...prev, ...cleanIds])));
      setCartItems((prev) => {
        const next = { ...prev };
        for (const id of cleanIds) {
          next[id] = Math.max(1, next[id] ?? 0);
        }
        return next;
      });
    }
    if (loadSummary.trim().length > 0) {
      setCustomDemandNote(loadSummary.trim());
    }
    setSelectedSector('residential');
    setSelectedServiceTitle('Hybrid Solar Systems');
    handleOpenInfoCategory('contact');
  };

  const handleApplyLoadCalculationFromStandalone = (
    recommendedIds: string[],
    loadSummary: string
  ) => {
    try {
      const payload: PendingLoadQuotePayload = {
        equipmentIds: recommendedIds,
        loadSummary,
      };
      window.localStorage.setItem(PENDING_LOAD_QUOTE_KEY, JSON.stringify(payload));
    } catch {
      // Proceed cleanly
    }
    window.location.href = './?apply=quote#our-information';
  };

  const handleToggleAccessory = (id: string) => {
    setSelectedAccessoryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleRequestService = (serviceTitle: string) => {
    setSelectedServiceTitle(serviceTitle);
    if (serviceTitle.toLowerCase().includes('commercial')) {
      setSelectedSector('commercial');
    } else if (serviceTitle.toLowerCase().includes('industrial')) {
      setSelectedSector('industrial');
    } else if (serviceTitle.toLowerCase().includes('residential')) {
      setSelectedSector('residential');
    }
    handleOpenInfoCategory('contact');
  };

  const handleSelectSectorForQuote = (sector: SectorId) => {
    setSelectedSector(sector);
    handleOpenInfoCategory('contact');
  };

  if (isCalculatorView) {
    return (
      <div className="min-h-screen flex flex-col synsolarise-canvas-bg text-[#091E42] dark:text-slate-100 transition-colors duration-200">
        <Navbar
          standaloneCalculatorMode
          onRequestQuote={() => {
            window.location.href = './#our-information';
          }}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1">
          <LoadCalculatorSection
            selectedEquipmentIds={selectedEquipmentIds}
            onApplyLoadCalculation={handleApplyLoadCalculationFromStandalone}
            onAddToCart={handleAddToCart}
            onBuyNow={(id) => {
              handleAddToCart(id);
              window.location.href = './#buying-section';
            }}
          />
        </main>

        <Footer />

        <CookieBanner />
      </div>
    );
  }

  const transitionProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.25, ease: 'easeOut' as const },
      };

  return (
    <div className="min-h-screen flex flex-col synsolarise-canvas-bg text-[#091E42] dark:text-slate-100 transition-colors duration-200">
      <RafScrollProgressBar />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Natural-scrolling top navigation bar (no sticky/fixed overlap) */}
      <Navbar
        onRequestQuote={() => handleOpenInfoCategory('contact')}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        primarySection={primarySection}
        isBuyingExpanded={isBuyingExpanded}
        activeInfoCategory={activeInfoCategory}
        cartItemCount={totalCartUnits}
        onSelectStore={handleOpenStore}
        onSelectInfoCategory={handleOpenInfoCategory}
      />

      <main className="flex-1">
        {/* 1. PRODUCT SHOWCASE: 3D Hardware Studio + Wave-Synced Display Showcase */}
        <HeroSection
          onOpenStore={() => handleOpenStore(false)}
          onOpenInformation={() => handleOpenInfoCategory('services')}
          onOpenSolarAnimation={() => scrollToElement('solar-flow')}
          onRequestQuote={() => handleOpenInfoCategory('contact')}
        />

        {/* 2. LIVE POWER CONTROLS: Interactive Solar Power, Inverter, Grid, Bypass & Battery Simulator */}
        <div id="solar-flow">
          <SolarWorkflowAnimationSection />
        </div>

        {/* 3. HOME LOAD CALCULATOR: Interactive Home Appliance Sizing & Brand Match */}
        <LoadCalculatorSection
          selectedEquipmentIds={selectedEquipmentIds}
          onApplyLoadCalculation={handleApplyInlineLoadCalculation}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
        />

        {/* 4. PROMINENT INVERTER & BATTERY BUYING SECTION BUTTON -> EXPANDS STORE ITEMS */}
        <section
          id="buying-section"
          className="relative synsolarise-canvas-bg border-b border-slate-200 dark:border-sky-400/20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
            <RafScrollReveal distance={18}>
              <div className="card-surface-dark-gradient card-interactive-lift relative rounded-2xl overflow-hidden border border-sky-400/30 p-6 sm:p-8 lg:p-10 text-white">
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#0052CC] via-[#0EA5E9] via-[#22C55E] to-[#F97316] solar-gradient-flow"
                />
                <RafScrollParallax
                  speed={14}
                  className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-amber-400/10"
                >
                  <div className="w-full h-full" />
                </RafScrollParallax>

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="max-w-2xl">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-amber-300">
                      Verified Hardware Store · {INVERTERS_BATTERIES_CATALOG.length} Models Available
                    </p>
                    <h2
                      className="font-display text-2xl sm:text-3xl font-bold text-white mt-1.5"
                      style={{ textWrap: 'balance' }}
                    >
                      Inverter &amp; Battery Buying Section
                    </h2>
                    <p className="text-sm sm:text-base text-slate-200 mt-2 leading-relaxed">
                      Preview full-size product photos, compare Late-2026 Pakistan rates, and add
                      inverters or lithium batteries directly to your cart.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-sky-200">
                      <span>GoodWe</span>
                      <span aria-hidden="true">·</span>
                      <span>Solis</span>
                      <span aria-hidden="true">·</span>
                      <span>Sungrow</span>
                      <span aria-hidden="true">·</span>
                      <span>iTel Energy</span>
                      <span aria-hidden="true">·</span>
                      <span>Pylontech</span>
                      <span aria-hidden="true">·</span>
                      <span>Inverex &amp; Knox</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    {totalCartUnits > 0 && (
                      <button
                        type="button"
                        onClick={() => handleOpenStore(true)}
                        className="btn-glass-premium inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[54px] rounded-full text-[#091E42] dark:text-white text-xs sm:text-sm font-mono font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingCart className="w-4 h-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                        <span className="tabular-nums">{totalCartUnits} in Cart</span>
                      </button>
                    )}

                    <motion.button
                      type="button"
                      aria-expanded={isBuyingExpanded}
                      onClick={() => {
                        setPrimarySection('store');
                        setIsBuyingExpanded((prev) => !prev);
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      className={`inline-flex items-center justify-center gap-3 px-7 py-4 min-h-[56px] rounded-full text-sm sm:text-base font-bold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                        isBuyingExpanded
                          ? 'btn-glass-premium text-[#091E42] dark:text-white'
                          : 'btn-solar-amber'
                      }`}
                    >
                      <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>
                        {isBuyingExpanded
                          ? 'Hide Inverter & Battery Store'
                          : 'Open Inverter & Battery Store'}
                      </span>
                      {isBuyingExpanded ? (
                        <ChevronUp className="w-5 h-5 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>
            </RafScrollReveal>
          </div>

          <AnimatePresence initial={false}>
            {isBuyingExpanded && (
              <motion.div
                key="buying-section-store"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <InvertersBatteriesSection
                  cartItems={cartItems}
                  onAddToCart={handleAddToCart}
                  onBuyNow={handleBuyNow}
                  onUpdateCartQty={handleUpdateCartQty}
                  onRemoveFromCart={handleRemoveFromCart}
                  onClearCart={handleClearCart}
                  onSyncCartToQuote={handleSyncCartToQuote}
                  onInquireEquipment={handleInquireEquipment}
                  onRequestCustomDemand={handleRequestCustomDemand}
                  onOpenQuotations={() => handleOpenInfoCategory('quotations')}
                  onOpenReviews={() => handleOpenInfoCategory('reviews')}
                  onOpenSiteUpload={() => handleOpenInfoCategory('site-upload')}
                  onOpenVideos={() => handleOpenInfoCategory('videos')}
                  onOpenLocationMap={() => handleOpenInfoCategory('location-map')}
                  isCartDrawerOpen={isCartDrawerOpen}
                  onToggleCartDrawer={setIsCartDrawerOpen}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* 5. DEDICATED MAIN MENU DIRECTORY: Residential / Commercial / Industrial Sectors + Category Launchpad + Location Card */}
        <section
          id="main-menu"
          className="synsolarise-canvas-bg solar-blueprint-grid border-b border-slate-200 dark:border-sky-400/20 py-12 lg:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Header + Sector Controls */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
                  <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Synsolarise Navigation Directory
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#091E42] dark:text-white mt-1">
                  Main Menu · Sectors, Store &amp; Location
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {SECTOR_OPTIONS.map((sec, idx) => {
                  const Icon = sec.icon;
                  const active = selectedSector === sec.id;
                  const iconColor =
                    active
                      ? 'text-amber-300'
                      : idx === 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : idx === 1
                      ? 'text-[#0052CC] dark:text-sky-400'
                      : 'text-amber-600 dark:text-amber-400';
                  return (
                    <motion.button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setSelectedSector(sec.id);
                        handleOpenInfoCategory('services');
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-bold cursor-pointer ${
                        active
                          ? 'btn-cobalt-glow'
                          : 'btn-glass-premium text-[#091E42] dark:text-slate-100'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" />
                      <span>{sec.label}</span>
                      <span
                        className={`hidden sm:inline font-mono text-[10px] ${
                          active ? 'text-sky-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        ({sec.range})
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Sector Cards + Relocated Location Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left 8 Cols: Sector Solutions + All Quick Categories */}
              <div className="lg:col-span-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {SECTOR_OPTIONS.map((sec, idx) => {
                    const Icon = sec.icon;
                    const active = selectedSector === sec.id;
                    return (
                      <div
                        key={sec.id}
                        className={`card-surface-gradient card-interactive-lift group rounded-xl border p-4 flex flex-col justify-between ${
                          active
                            ? 'border-[#0052CC] dark:border-sky-400 ring-1 ring-[#0052CC]/25 dark:ring-sky-400/25'
                            : 'border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC] dark:hover:border-sky-400'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`${
                                idx === 0
                                  ? 'icon-frame-emerald'
                                  : idx === 1
                                  ? 'icon-frame-cobalt'
                                  : 'icon-frame-amber'
                              } inline-flex items-center justify-center w-9 h-9 rounded-lg`}
                            >
                              <Icon className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="font-mono text-[10px] font-semibold text-[#0052CC] dark:text-sky-300">
                              {sec.range}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-bold text-[#091E42] dark:text-white mt-2.5">
                            {sec.label} Solar
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {sec.summary}
                          </p>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-sky-400/15 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSector(sec.id);
                              handleOpenInfoCategory('services');
                            }}
                            className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                          >
                            View {sec.label} Services
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectSectorForQuote(sec.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#091E42] dark:text-sky-300 hover:text-[#0052CC] cursor-pointer"
                          >
                            Quote
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Access Bar for Hardware Store & Engineering Tabs */}
                <div className="card-surface-gradient rounded-xl border border-slate-200 dark:border-sky-400/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-sky-300">
                      Jump Directly to Store or Workspace Tabs
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenStore(false)}
                      className="btn-solar-amber inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[34px] rounded-full text-xs font-bold cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      Open Full Hardware Store
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {INFO_CATEGORY_META.slice(0, 8).map((cat, idx) => {
                      const Icon = cat.icon;
                      const frameClass =
                        cat.id === 'videos'
                          ? 'icon-frame-crimson'
                          : idx % 3 === 0
                          ? 'icon-frame-emerald'
                          : idx % 3 === 1
                          ? 'icon-frame-cobalt'
                          : 'icon-frame-amber';
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleOpenInfoCategory(cat.id)}
                          className="interactive-tile-lift group inline-flex items-center justify-start gap-2.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 dark:border-sky-400/25 bg-white/85 dark:bg-[#061121]/90 text-xs font-semibold text-[#091E42] dark:text-slate-100 hover:border-[#0052CC] dark:hover:border-sky-400 cursor-pointer whitespace-nowrap truncate"
                        >
                          <span
                            className={`${frameClass} w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0`}
                          >
                            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                          <span className="truncate">{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right 4 Cols: Relocated Google Location Details Card in Main Menu */}
              <div className="card-surface-dark-gradient card-interactive-lift lg:col-span-4 rounded-2xl border border-sky-400/30 text-white p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      Google Location Hub
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/10 border border-white/15 text-sky-200">
                      24.8607° N, 67.0011° E
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white mt-2.5">
                    {COMPANY_INFO.name} Office &amp; Dispatch
                  </h3>
                  <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                    Karachi Hub &amp; Nationwide Pakistan Turnkey Solar Delivery ·{' '}
                    {COMPANY_INFO.owner} ({COMPANY_INFO.designation})
                  </p>

                  <div className="mt-4 space-y-2 text-xs font-mono text-sky-100 bg-[#040C18]/75 rounded-xl p-3 border border-white/10">
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span>
                        {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.phoneDisplay2}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                      <span>{COMPANY_INFO.email}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Youtube className="w-3.5 h-3.5 text-red-400 shrink-0" aria-hidden="true" />
                      <a
                        href={COMPANY_INFO.youtubeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-amber-300"
                      >
                        YouTube {COMPANY_INFO.youtubeHandle}
                      </a>
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={() => handleOpenInfoCategory('location-map')}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  className="btn-solar-primary mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  Open Interactive Google Map
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.button>
              </div>
            </div>
          </div>
        </section>

        {/* 6. UPLOADED PICTURES SHOWCASE & RECENTLY COMPLETED PROJECTS GALLERY */}
        <section
          id="recent-projects"
          className="synsolarise-canvas-bg border-b border-slate-200 dark:border-sky-400/20 py-12 lg:py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <UploadedGalleryShowcase
              onOpenSiteUpload={() => handleOpenInfoCategory('site-upload')}
              onRequestQuote={() => handleOpenInfoCategory('contact')}
            />

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pt-2">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
                  <FolderKanban className="w-3.5 h-3.5 text-[#F97316] dark:text-[#FACC15]" aria-hidden="true" />
                  Verified Engineering Portfolio
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061A40] dark:text-white mt-1">
                  Recently Completed Projects
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenInfoCategory('projects')}
                  className="btn-cobalt-glow inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
                  Inspect Full Project Gallery
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenInfoCategory('site-upload')}
                  className="btn-solar-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-emerald-200" aria-hidden="true" />
                  Site Photo Uploads
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recentCompletedProjects.map((project, idx) => {
                const heroPhoto = project.media.find((m) => m.type === 'image');
                const isRealSitePhoto = project.provenance === 'Actual Synsolarise Site';
                return (
                  <RafScrollReveal
                    key={project.id}
                    distance={18}
                    staggerIndex={idx}
                    className="h-full"
                  >
                  <motion.article
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="card-surface-gradient card-interactive-lift group h-full rounded-xl border border-slate-200 dark:border-sky-400/20 overflow-hidden flex flex-col justify-between hover:border-[#0052CC] dark:hover:border-sky-400"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full bg-[#051026] overflow-hidden">
                        {heroPhoto && isRealSitePhoto ? (
                          <>
                            <img
                              src={heroPhoto.src}
                              alt=""
                              aria-hidden="true"
                              className="absolute inset-0 w-full h-full object-cover scale-110 blur-lg opacity-30 pointer-events-none"
                            />
                            <ResilientImage
                              src={heroPhoto.src}
                              alt={heroPhoto.alt}
                              fallbackTitle={project.title}
                              className="relative z-10 w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                            />
                          </>
                        ) : (
                          heroPhoto && (
                            <ResilientImage
                              src={heroPhoto.src}
                              alt={heroPhoto.alt}
                              fallbackTitle={project.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent pointer-events-none z-20" />
                        <span className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded bg-[#051026]/90 font-mono text-[10px] font-bold text-amber-300 tabular-nums">
                          {project.systemSizeKw}
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#0052CC] dark:text-sky-300 truncate">
                          <span>{project.primaryCategory}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 truncate">
                            {project.provenance}
                          </span>
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#091E42] dark:text-white mt-1 leading-snug line-clamp-2">
                          {project.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2">
                          {project.commissioningHighlight}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 border-t border-slate-200/70 dark:border-sky-400/15 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {project.annualProductionKwh}/yr
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenInfoCategory('projects')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#091E42] dark:text-sky-300 hover:text-[#0052CC] cursor-pointer"
                      >
                        Details
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.article>
                  </RafScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. ENGINEERING INFORMATION & COLLAPSIBLE WORKSPACE (Side-Aligned Categories + Featured Site Photo Upload Card) */}
        <section
          id="our-information"
          className="synsolarise-canvas-bg border-b border-slate-200 dark:border-sky-400/20 py-12 lg:py-16 overflow-x-clip"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-end justify-between gap-4 mb-6"
            >
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
                  Synsolarise Engineering Hub
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#091E42] dark:text-white mt-1">
                  Our Information
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsInfoCategoryOpen((prev) => !prev)}
                className="btn-glass-premium interactive-tile-lift inline-flex items-center gap-2 px-4 min-h-[40px] rounded-full font-mono text-xs font-semibold text-[#091E42] dark:text-sky-200 cursor-pointer"
              >
                {isInfoCategoryOpen ? (
                  <>
                    <Minus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" aria-hidden="true" />
                    <span>Collapse Active Panel</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                    <span>Expand Active Panel</span>
                  </>
                )}
              </button>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT-ALIGNED COLLAPSIBLE CATEGORY RAIL */}
              <aside
                aria-label="Our Information Categories"
                className="lg:col-span-4 space-y-4 lg:sticky lg:top-4"
              >
                {/* Featured Interactive Card: Site Photo Uploads -> Directly Opens Photo Upload Interface */}
                {(() => {
                  const uploadMeta = INFO_CATEGORY_META.find((c) => c.id === 'site-upload')!;
                  const isUploadActive = activeInfoCategory === 'site-upload' && isInfoCategoryOpen;
                  return (
                    <motion.button
                      type="button"
                      aria-expanded={isUploadActive}
                      onClick={() => handleToggleInfoCategory('site-upload')}
                      initial={prefersReducedMotion ? false : { opacity: 0, x: -18, y: 12 }}
                      whileInView={prefersReducedMotion ? undefined : { opacity: 1, x: 0, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className={`group card-interactive-lift w-full text-left rounded-2xl overflow-hidden border cursor-pointer ${
                        isUploadActive
                          ? 'card-surface-dark-gradient text-white border-emerald-400 ring-2 ring-emerald-400/40'
                          : 'card-surface-gradient text-[#091E42] dark:text-white border-emerald-700/35 dark:border-emerald-400/35 hover:border-emerald-600 dark:hover:border-emerald-400'
                      }`}
                    >
                      <div className="h-1 w-full bg-gradient-to-r from-[#16A34A] via-[#0052CC] to-[#F59E0B]" />
                      <div className="p-4 flex items-center gap-3.5">
                        <div className="relative w-16 h-16 rounded-xl bg-white border border-slate-200 dark:border-sky-400/25 overflow-hidden shrink-0 shadow-xs">
                          <ResilientImage
                            src={uploadMeta.thumbSrc}
                            alt={uploadMeta.thumbAlt}
                            fallbackTitle={uploadMeta.label}
                            className="w-full h-full object-cover object-top"
                          />
                          <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                                isUploadActive
                                  ? 'text-amber-300'
                                  : 'text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              Tap Card · Direct Uploader
                            </span>
                            {isUploadActive ? (
                              <Minus className="w-4 h-4 shrink-0 text-emerald-300" aria-hidden="true" />
                            ) : (
                              <Plus className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                            )}
                          </div>
                          <h3 className="font-display text-base font-bold leading-snug mt-0.5">
                            {uploadMeta.label}
                          </h3>
                          <p
                            className={`text-xs mt-0.5 line-clamp-2 ${
                              isUploadActive
                                ? 'text-sky-100'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {uploadMeta.subtitle}
                          </p>
                          <span
                            className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${
                              isUploadActive
                                ? 'bg-amber-400 text-[#061121]'
                                : 'bg-emerald-700 text-white dark:bg-emerald-600'
                            }`}
                          >
                            <Upload className="w-3 h-3" aria-hidden="true" />
                            <span>Open Photo Upload Interface</span>
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })()}

                {/* Collapsible Group of Remaining Categories Aligned Cleanly to Left Side */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, x: -18, y: 16 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="card-surface-gradient rounded-2xl border border-slate-200 dark:border-sky-400/25 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isRemainingCategoriesOpen}
                    onClick={() => setIsRemainingCategoriesOpen((prev) => !prev)}
                    className="interactive-tile-lift w-full px-4 py-3.5 flex items-center justify-between gap-2 bg-gradient-to-r from-[#091E42]/5 via-[#15803D]/5 to-transparent dark:from-sky-950/60 dark:via-emerald-950/30 dark:to-transparent border-b border-slate-200/80 dark:border-sky-400/20 cursor-pointer"
                  >
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#091E42] dark:text-sky-200">
                      Engineering Categories ({INFO_CATEGORY_META.length - 1})
                    </span>
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 dark:bg-[#061121] border border-slate-300 dark:border-sky-400/30 text-[#091E42] dark:text-sky-300">
                      {isRemainingCategoriesOpen ? (
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isRemainingCategoriesOpen && (
                    <div className="p-2.5 space-y-2">
                      {INFO_CATEGORY_META.filter((c) => c.id !== 'site-upload').map((cat, idx) => {
                        const isActive = activeInfoCategory === cat.id && isInfoCategoryOpen;
                        return (
                          <motion.button
                            key={cat.id}
                            type="button"
                            aria-expanded={isActive}
                            onClick={() => handleToggleInfoCategory(cat.id)}
                            initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                            whileInView={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                              duration: 0.34,
                              delay: Math.min(idx * 0.035, 0.28),
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`group interactive-tile-lift relative w-full text-left rounded-xl p-2.5 border cursor-pointer flex items-center gap-3 overflow-hidden ${
                              isActive
                                ? 'bg-gradient-to-r from-[#091E42] via-[#0B2A4A] to-[#0052CC] text-white border-[#0052CC] shadow-sm'
                                : 'bg-slate-50/85 dark:bg-[#061121]/85 text-[#091E42] dark:text-slate-100 border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC] dark:hover:border-sky-400 hover:bg-white dark:hover:bg-[#0E2444]'
                            }`}
                          >
                            {/* Realistic Image Icon Badge */}
                            <div
                              className={`relative w-11 h-11 rounded-lg bg-white p-0.5 border overflow-hidden shrink-0 shadow-xs ${
                                isActive
                                  ? 'border-amber-300 ring-2 ring-amber-400/40'
                                  : 'border-slate-200 dark:border-sky-400/30 group-hover:border-[#0052CC]'
                              }`}
                            >
                              <ResilientImage
                                src={cat.thumbSrc}
                                alt={cat.thumbAlt}
                                fallbackTitle={cat.label}
                                className={`w-full h-full ${
                                  cat.id === 'projects'
                                    ? 'object-cover rounded-md'
                                    : cat.id === 'services' || cat.id === 'quotations'
                                    ? 'object-contain bg-[#051026] rounded-md'
                                    : 'object-contain'
                                }`}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="font-display text-xs sm:text-sm font-bold leading-tight truncate">
                                {cat.label}
                              </p>
                              <p
                                className={`text-[11px] mt-0.5 truncate ${
                                  isActive
                                    ? 'text-sky-100'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {cat.subtitle}
                              </p>
                            </div>

                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 border transition-colors ${
                                isActive
                                  ? 'bg-amber-400 text-[#061121] border-amber-300'
                                  : 'bg-white dark:bg-[#0B1B33] text-[#091E42] dark:text-sky-300 border-slate-200 dark:border-sky-400/25 group-hover:border-[#0052CC]'
                              }`}
                            >
                              {isActive ? (
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </aside>

              {/* RIGHT WORKSPACE PANEL: Seamless Animated Category View */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-8 min-w-0"
              >
                <AnimatePresence mode="wait">
                  {isInfoCategoryOpen ? (
                    <motion.div
                      key={activeInfoCategory}
                      {...transitionProps}
                      className="rounded-2xl overflow-hidden border border-slate-200 dark:border-sky-400/25 bg-white dark:bg-[#08162B] shadow-sm"
                    >
                      {activeInfoCategory === 'quotations' && (
                        <QuotationsPackagesSection
                          onApplyQuotationToForm={(summary) => handleRequestCustomDemand(summary)}
                        />
                      )}

                      {activeInfoCategory === 'services' && (
                        <ServicesSection
                          highlightedSector={selectedSector}
                          onRequestService={handleRequestService}
                        />
                      )}

                      {activeInfoCategory === 'accessories' && (
                        <AccessoriesCatalog
                          selectedAccessoryIds={selectedAccessoryIds}
                          onToggleAccessory={handleToggleAccessory}
                          onProceedToQuote={() => handleOpenInfoCategory('contact')}
                        />
                      )}

                      {activeInfoCategory === 'about' && <BrandsAndAboutSection />}

                      {activeInfoCategory === 'projects' && (
                        <ProjectsSection onRequestSimilarProject={handleSelectSectorForQuote} />
                      )}

                      {activeInfoCategory === 'site-upload' && (
                        <SitePictureUploadSection
                          highlightUploadSignal={siteUploadSignal}
                          onRequestSimilarSite={(summary) => handleRequestCustomDemand(summary)}
                        />
                      )}

                      {activeInfoCategory === 'videos' && (
                        <WorkVideosSection
                          onRequestSimilarSystem={(summary) => handleRequestCustomDemand(summary)}
                        />
                      )}

                      {activeInfoCategory === 'reviews' && (
                        <TestimonialsSection
                          onShareFeedback={() => handleOpenInfoCategory('contact')}
                          onOpenSiteUpload={() => handleOpenInfoCategory('site-upload')}
                        />
                      )}

                      {activeInfoCategory === 'location-map' && (
                        <SynsolariseMapSection
                          onSelectLocationForSurvey={(summary) =>
                            handleRequestCustomDemand(summary)
                          }
                        />
                      )}

                      {activeInfoCategory === 'faq' && (
                        <FaqSection
                          onAskQuestion={() => handleOpenInfoCategory('contact')}
                        />
                      )}

                      {activeInfoCategory === 'contact' && (
                        <ContactSection
                          selectedSector={selectedSector}
                          onChangeSector={setSelectedSector}
                          selectedServiceTitle={selectedServiceTitle}
                          onChangeServiceTitle={setSelectedServiceTitle}
                          selectedEquipmentIds={selectedEquipmentIds}
                          onRemoveEquipment={(id) =>
                            setSelectedEquipmentIds((prev) =>
                              prev.filter((item) => item !== id)
                            )
                          }
                          onClearEquipment={() => setSelectedEquipmentIds([])}
                          customDemandNote={customDemandNote}
                          onClearCustomDemand={() => setCustomDemandNote('')}
                          selectedAccessoryIds={selectedAccessoryIds}
                          onRemoveAccessory={(id) =>
                            setSelectedAccessoryIds((prev) =>
                              prev.filter((item) => item !== id)
                            )
                          }
                          onClearAccessories={() => setSelectedAccessoryIds([])}
                          onOpenLocationMap={() => handleOpenInfoCategory('location-map')}
                        />
                      )}
                    </motion.div>
                  ) : (
                    <div className="card-surface-gradient rounded-2xl border border-dashed border-slate-300 dark:border-sky-400/30 p-8 text-center">
                      <p className="font-display text-base font-bold text-[#091E42] dark:text-white">
                        Category Panel Collapsed
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                        Select any category on the left or tap Site Photo Uploads to expand details here.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenInfoCategory('site-upload')}
                        className="btn-solar-primary mt-4 inline-flex items-center gap-2 px-5 min-h-[42px] rounded-full text-xs font-bold cursor-pointer"
                      >
                        <Camera className="w-4 h-4" aria-hidden="true" />
                        <span>Open Site Photo Uploads</span>
                      </button>
                    </div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer
        onSelectStore={() => handleOpenStore(false)}
        onSelectInfoCategory={handleOpenInfoCategory}
      />

      <CookieBanner />
    </div>
  );
}
