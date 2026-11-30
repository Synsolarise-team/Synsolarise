import { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  BatteryCharging,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  Minus,
  Plus,
  Search,
  Send,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  COMPANY_INFO,
  DEMAND_SPOTLIGHT_PACKAGES,
  EQUIPMENT_BRAND_FILTERS,
  EQUIPMENT_CAPACITY_BANDS,
  EQUIPMENT_PRODUCT_TYPES,
  INVERTERS_BATTERIES_CATALOG,
  SOLAR_SOLUTION_PRICE_COMPARISONS,
  getBatteryCapacityIndicator,
  getPointDetailText,
  type DemandSpotlightPackage,
  type EquipmentBrandFilter,
  type EquipmentCapacityBand,
  type EquipmentProductType,
  type InverterBatteryProduct,
} from '../data/synsolariseData';
import { PointDetailItem } from './PointDetailItem';
import { ProductPreviewModal } from './ProductPreviewModal';
import { ResilientImage } from './ResilientImage';
import { BrandEmblemIcon, BrandMarkLogo, SmartEquipmentIcon } from './SmartEquipmentIcon';
import { VirtualizedProductGrid } from './VirtualizedProductGrid';
import { rafScrollToY, useInViewport } from '../utils/rafScroll';

interface InvertersBatteriesSectionProps {
  cartItems: Record<string, number>;
  onAddToCart: (id: string) => void;
  onBuyNow: (id: string) => void;
  onUpdateCartQty: (id: string, qty: number) => void;
  onRemoveFromCart: (id: string) => void;
  onClearCart: () => void;
  onSyncCartToQuote: () => void;
  onInquireEquipment: (product: InverterBatteryProduct) => void;
  onRequestCustomDemand: (demandSummary: string) => void;
  onOpenQuotations?: () => void;
  onOpenReviews?: () => void;
  onOpenSiteUpload?: () => void;
  onOpenVideos?: () => void;
  onOpenLocationMap?: () => void;
  isCartDrawerOpen?: boolean;
  onToggleCartDrawer?: (open: boolean) => void;
}

function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

function formatPlatformLabel(platform: InverterBatteryProduct['voltagePlatform']): string {
  if (platform === 'Portable') return 'Plug & Play Solar / All-in-One';
  if (platform === 'LV-48V') return 'LV 48V / 51.2V Hybrid';
  return 'High-Voltage (HV) ESS';
}

const FEATURED_LITHIUM_BATTERY_IDS = [
  'itel-10kwh-lithium',
  'itel-16kwh-lithium',
  'pylontech-16kwh-fidus-plus',
  'goodwe-lynx-a-16kwh',
] as const;

export function InvertersBatteriesSection({
  cartItems,
  onAddToCart,
  onBuyNow,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onSyncCartToQuote,
  onInquireEquipment,
  onRequestCustomDemand,
  onOpenQuotations,
  onOpenReviews,
  onOpenSiteUpload,
  onOpenVideos,
  onOpenLocationMap,
  isCartDrawerOpen = false,
  onToggleCartDrawer,
}: InvertersBatteriesSectionProps) {
  const [activeType, setActiveType] = useState<EquipmentProductType>('All');
  const [activeBrand, setActiveBrand] = useState<EquipmentBrandFilter>('All');
  const [activeCapacity, setActiveCapacity] = useState<EquipmentCapacityBand>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  // Product Image Preview modal & Add-to-Cart confirmation toast
  const [previewProductId, setPreviewProductId] = useState<string | null>(null);
  const [recentAddedProduct, setRecentAddedProduct] = useState<InverterBatteryProduct | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Single-expand accordion states
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const [expandedDemandId, setExpandedDemandId] = useState<string | null>(null);
  const [showRatesComparison, setShowRatesComparison] = useState(false);

  // Interactive Custom Demand Builder state
  const [demandCategory, setDemandCategory] = useState('Hybrid Solar Inverter');
  const [demandBrand, setDemandBrand] = useState('GoodWe');
  const [demandCapacity, setDemandCapacity] = useState('10 kW');
  const [demandNotes, setDemandNotes] = useState('');

  const handleAddWithFeedback = useCallback(
    (id: string) => {
      onAddToCart(id);
      const product = INVERTERS_BATTERIES_CATALOG.find((p) => p.id === id) ?? null;
      if (product) {
        setRecentAddedProduct(product);
        if (toastTimerRef.current) {
          window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
          setRecentAddedProduct(null);
        }, 3200);
      }
    },
    [onAddToCart]
  );

  const handleSelectType = (nextType: EquipmentProductType) => {
    setActiveType(nextType);
    setActiveCapacity('All');
    setExpandedProductId(null);
    if (nextType !== 'All' && activeBrand !== 'All') {
      const hasMatch = INVERTERS_BATTERIES_CATALOG.some(
        (item) => item.type === nextType && item.brand === activeBrand
      );
      if (!hasMatch) {
        setActiveBrand('All');
      }
    }
  };

  const handleSelectBrand = (nextBrand: EquipmentBrandFilter) => {
    setActiveBrand(nextBrand);
    setExpandedProductId(null);
    if (nextBrand !== 'All' && activeType !== 'All') {
      const hasMatch = INVERTERS_BATTERIES_CATALOG.some(
        (item) => item.brand === nextBrand && item.type === activeType
      );
      if (!hasMatch) {
        setActiveType('All');
      }
    }
  };

  const visibleCapacityBands = useMemo(() => {
    if (activeType === 'Power Banks') {
      return EQUIPMENT_CAPACITY_BANDS.filter(
        (band) => band === 'All' || band.startsWith('Portable')
      );
    }
    if (activeType === 'Inverters') {
      return EQUIPMENT_CAPACITY_BANDS.filter(
        (band) => band === 'All' || /kW$/i.test(band)
      );
    }
    if (activeType === 'Batteries') {
      return EQUIPMENT_CAPACITY_BANDS.filter(
        (band) => band === 'All' || /kWh$/i.test(band)
      );
    }
    return EQUIPMENT_CAPACITY_BANDS;
  }, [activeType]);

  const featuredLithiumBatteries = useMemo(
    () =>
      FEATURED_LITHIUM_BATTERY_IDS.map((id) =>
        INVERTERS_BATTERIES_CATALOG.find((item) => item.id === id)
      ).filter((item): item is InverterBatteryProduct => Boolean(item)),
    []
  );

  const storeSectionRef = useRef<HTMLElement | null>(null);
  const isStoreInView = useInViewport(storeSectionRef, '140px 0px 140px 0px');
  const [jumpTargetId, setJumpTargetId] = useState<string | null>(null);

  const handleInspectFeaturedBattery = useCallback((item: InverterBatteryProduct) => {
    setActiveType('Batteries');
    setActiveBrand('All');
    setActiveCapacity(item.capacityBand);
    setSearchQuery('');
    setExpandedProductId(item.id);
    window.setTimeout(() => {
      setJumpTargetId(item.id);
    }, 50);
  }, []);

  const hasActiveFilters =
    activeType !== 'All' ||
    activeBrand !== 'All' ||
    activeCapacity !== 'All' ||
    searchQuery.trim().length > 0;

  const typeCounts = useMemo(() => {
    const counts: Record<EquipmentProductType, number> = {
      All: INVERTERS_BATTERIES_CATALOG.length,
      Inverters: 0,
      Batteries: 0,
      'Power Banks': 0,
    };
    INVERTERS_BATTERIES_CATALOG.forEach((item) => {
      counts[item.type] += 1;
    });
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = INVERTERS_BATTERIES_CATALOG.filter((item) => {
      const matchesType = activeType === 'All' || item.type === activeType;
      const matchesBrand = activeBrand === 'All' || item.brand === activeBrand;
      const matchesCapacity =
        activeCapacity === 'All' || item.capacityBand === activeCapacity;
      const matchesSearch =
        q.length === 0 ||
        item.modelName.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.capacityRating.toLowerCase().includes(q) ||
        item.seriesCategory.toLowerCase().includes(q);
      return matchesType && matchesBrand && matchesCapacity && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.unitPricePkr - b.unitPricePkr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.unitPricePkr - a.unitPricePkr);
    }
    return list;
  }, [activeType, activeBrand, activeCapacity, searchQuery, sortBy]);

  const [spotlightProductIndex, setSpotlightProductIndex] = useState(0);

  const safeSpotlightIndex =
    filteredProducts.length > 0
      ? Math.min(spotlightProductIndex, filteredProducts.length - 1)
      : 0;
  const spotlightProduct = filteredProducts[safeSpotlightIndex] ?? null;

  const stepSpotlightProduct = (delta: number) => {
    if (filteredProducts.length <= 1) return;
    setSpotlightProductIndex(
      (safeSpotlightIndex + delta + filteredProducts.length) % filteredProducts.length
    );
  };

  const previewProduct = useMemo(
    () =>
      previewProductId
        ? INVERTERS_BATTERIES_CATALOG.find((item) => item.id === previewProductId) ?? null
        : null,
    [previewProductId]
  );

  // Cart derivations
  const cartEntries = useMemo(() => {
    return Object.entries(cartItems)
      .map(([id, qty]) => {
        const product = INVERTERS_BATTERIES_CATALOG.find((p) => p.id === id);
        if (!product || qty <= 0) return null;
        return { product, qty };
      })
      .filter(
        (entry): entry is { product: InverterBatteryProduct; qty: number } =>
          entry !== null
      );
  }, [cartItems]);

  const totalCartUnits = useMemo(
    () => cartEntries.reduce((acc, entry) => acc + entry.qty, 0),
    [cartEntries]
  );

  const totalCartPkr = useMemo(
    () =>
      cartEntries.reduce(
        (acc, entry) => acc + entry.product.unitPricePkr * entry.qty,
        0
      ),
    [cartEntries]
  );

  // Compatibility analysis & smart complementary pairing recommendations
  const cartCompatibility = useMemo(() => {
    const powerBanks = cartEntries
      .filter((e) => e.product.type === 'Power Banks')
      .map((e) => e.product);
    const portableAio = cartEntries
      .filter((e) => e.product.type === 'Inverters' && e.product.voltagePlatform === 'Portable')
      .map((e) => e.product);
    const inverters = cartEntries
      .filter((e) => e.product.type === 'Inverters' && e.product.voltagePlatform !== 'Portable')
      .map((e) => e.product);
    const batteries = cartEntries
      .filter((e) => e.product.type === 'Batteries')
      .map((e) => e.product);

    const hasLvInv = inverters.some((i) => i.voltagePlatform === 'LV-48V');
    const hasHvInv = inverters.some((i) => i.voltagePlatform === 'HV');
    const hasLvBat = batteries.some((b) => b.voltagePlatform === 'LV-48V');
    const hasHvBat = batteries.some((b) => b.voltagePlatform === 'HV');

    let status: 'empty' | 'ok' | 'mismatch' | 'partial' = 'empty';
    let message = '';
    let suggestedAddons: InverterBatteryProduct[] = [];

    if (cartEntries.length === 0) {
      status = 'empty';
    } else if (
      (powerBanks.length > 0 || portableAio.length > 0) &&
      inverters.length === 0 &&
      batteries.length === 0
    ) {
      status = 'ok';
      message =
        'Plug & play portable power bank / All-in-One unit ready — no external battery or inverter wiring required.';
    } else if ((hasLvInv && hasHvBat) || (hasHvInv && hasLvBat)) {
      status = 'mismatch';
      message =
        'Mixed battery voltage detected: LV 48V/51.2V inverters require 48V LiFePO4 batteries, while High-Voltage (HV) inverters require HV stack racks.';
    } else if (inverters.length > 0 && batteries.length > 0) {
      status = 'ok';
      message = hasHvInv
        ? 'High-Voltage (HV) Inverter + HV Battery Bank voltage verified.'
        : '48V/51.2V Hybrid Inverter + LiFePO4 BMS pairing verified.';
    } else if (inverters.length > 0 && batteries.length === 0) {
      if (hasLvInv) {
        status = 'partial';
        message = 'LV Hybrid Inverter selected — pair a compatible 48V/51.2V LiFePO4 battery below:';
        suggestedAddons = INVERTERS_BATTERIES_CATALOG.filter(
          (p) => p.type === 'Batteries' && p.voltagePlatform === 'LV-48V'
        ).slice(0, 3);
      } else {
        status = 'partial';
        message = 'HV Inverter selected — pair a compatible High-Voltage battery stack below:';
        suggestedAddons = INVERTERS_BATTERIES_CATALOG.filter(
          (p) => p.type === 'Batteries' && p.voltagePlatform === 'HV'
        ).slice(0, 3);
      }
    } else if (batteries.length > 0 && inverters.length === 0) {
      status = 'partial';
      const targetPlatform = hasHvBat ? 'HV' : 'LV-48V';
      message = `Battery selected — pair a compatible ${
        hasHvBat ? 'High-Voltage' : '48V/51.2V'
      } hybrid inverter below:`;
      suggestedAddons = INVERTERS_BATTERIES_CATALOG.filter(
        (p) => p.type === 'Inverters' && p.voltagePlatform === targetPlatform
      ).slice(0, 3);
    }

    return { status, message, suggestedAddons };
  }, [cartEntries]);

  const buildCartWhatsappHref = () => {
    const lines = cartEntries.map(
      (entry, index) =>
        `${index + 1}. ${entry.qty}x ${entry.product.modelName} (${entry.product.capacityRating}) — ${formatPkr(
          entry.product.unitPricePkr * entry.qty
        )}`
    );
    const text = [
      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}),`,
      `I want to buy & finalize my Solar Hardware Order:`,
      ``,
      ...lines,
      ``,
      `Estimated Hardware Total: ${formatPkr(totalCartPkr)}`,
      cartCompatibility.message ? `Pairing Note: ${cartCompatibility.message}` : '',
      `Please confirm availability, official warranty & delivery/installation schedule.`,
    ]
      .filter(Boolean)
      .join('\n');
    return `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(text)}`;
  };

  const buildWhatsappProductHref = (item: InverterBatteryProduct) => {
    const text = [
      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}),`,
      `I would like to buy / inquire about:`,
      `Model: ${item.modelName}`,
      `Capacity: ${item.capacityRating}`,
      `Listed SYNSOLARISE Price: ${item.synsolarisePrice}`,
      `Series: ${item.seriesCategory}`,
    ].join('\n');
    return `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(text)}`;
  };

  const buildWhatsappPackageHref = (pkg: DemandSpotlightPackage) => {
    const text = [
      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}),`,
      `I am interested in your High-Demand Configuration:`,
      `Package: ${pkg.title}`,
      `Capacity: ${pkg.capacitySummary}`,
    ].join('\n');
    return `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(text)}`;
  };

  const customDemandSummary = `${demandCategory} · Brand: ${demandBrand} · Capacity: ${
    demandCapacity.trim() || 'To be sized'
  }${demandNotes.trim() ? ` · Notes: ${demandNotes.trim()}` : ''}`;

  const customDemandWhatsappHref = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    [
      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}),`,
      `On-Demand Solar Equipment Request:`,
      `Type: ${demandCategory}`,
      `Preferred Brand: ${demandBrand}`,
      `Required Capacity: ${demandCapacity.trim() || 'To be assessed'}`,
      demandNotes.trim() ? `Site Details: ${demandNotes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  return (
    <section
      ref={storeSectionRef}
      id="inverters-batteries"
      className={`relative bg-[#F8FAFC] dark:bg-[#061121] border-b border-slate-200 dark:border-sky-400/20 py-10 lg:py-14 overflow-hidden transition-colors duration-200 ${
        !isStoreInView ? 'perf-paused' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Clean Store Command & Express Cart Strip */}
        <div className="card-surface-gradient rounded-2xl border border-slate-200 dark:border-sky-400/25 overflow-hidden mb-6 shadow-sm">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#061A40] via-[#0052CC] via-[#15803D] to-[#F59E0B]"
          />
          <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
                Direct Equipment Store · Late-2026 Verified Rates
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#091E42] dark:text-white mt-0.5">
                Preview Listed Products, Pair Voltage &amp; Add to Cart
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Click any product photo or <strong className="text-[#0052CC] dark:text-sky-300">Preview</strong> to inspect full-size hardware details, or tap <strong className="text-emerald-700 dark:text-emerald-300">Add to Cart</strong> for automatic inverter-battery compatibility check.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-white dark:bg-[#08162B] border border-slate-200 dark:border-sky-400/25">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 dark:text-sky-300 shrink-0" aria-hidden="true" />
                <label htmlFor="store-sort" className="sr-only">
                  Sort listed products
                </label>
                <select
                  id="store-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                  className="bg-transparent text-xs font-semibold text-[#091E42] dark:text-white focus:outline-none cursor-pointer"
                >
                  <option value="featured" className="bg-white dark:bg-[#08162B]">Sort: Featured</option>
                  <option value="price-asc" className="bg-white dark:bg-[#08162B]">Price: Low to High</option>
                  <option value="price-desc" className="bg-white dark:bg-[#08162B]">Price: High to Low</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onToggleCartDrawer) {
                    onToggleCartDrawer(!isCartDrawerOpen);
                  } else {
                    const cartEl = document.getElementById('store-cart');
                    if (cartEl) {
                      const top =
                        cartEl.getBoundingClientRect().top +
                        (window.scrollY || window.pageYOffset || 0) -
                        16;
                      rafScrollToY(top, 650);
                    }
                  }
                }}
                className="btn-cobalt-glow inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-xl text-left cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs font-bold tabular-nums">
                  Cart ({totalCartUnits})
                </span>
                {totalCartPkr > 0 && (
                  <span className="font-mono text-xs font-semibold text-amber-200 tabular-nums border-l border-white/25 pl-2">
                    {formatPkr(totalCartPkr)}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Featured 10 kWh & 16 kWh Lithium Batteries · Market Price Showcase */}
        <div className="card-surface-gradient rounded-2xl border border-slate-200 dark:border-sky-400/25 p-4 sm:p-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-sky-400/15">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
                10 kWh &amp; 16 kWh LiFePO4 · Verified Pakistan Market Rates
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#091E42] dark:text-white mt-0.5">
                Featured 16 kWh &amp; 10 kWh Storage Lineup (GoodWe · Pylontech · iTel Energy)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveType('Batteries');
                setActiveBrand('All');
                setActiveCapacity('All');
                setSearchQuery('');
              }}
              className="btn-glass-premium interactive-tile-lift inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#091E42] dark:text-sky-200 rounded-full whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              Filter All Batteries
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredLithiumBatteries.map((bat) => {
              const qtyInCart = cartItems[bat.id] ?? 0;
              const batIndicator = getBatteryCapacityIndicator(bat);
              return (
                <article
                  key={`featured-${bat.id}`}
                  className={`card-surface-gradient card-interactive-lift rounded-xl border p-3.5 flex flex-col justify-between ${
                    qtyInCart > 0
                      ? 'border-emerald-700 dark:border-emerald-400 ring-1 ring-emerald-700/20'
                      : 'border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC]'
                  }`}
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setPreviewProductId(bat.id)}
                      aria-label={`Preview ${bat.modelName} image and specs`}
                      className="w-full text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-lg"
                    >
                      <div className="relative aspect-[4/3] w-full rounded-lg bg-white border border-slate-200 dark:border-sky-400/20 p-2 mb-2.5 flex items-center justify-center overflow-hidden">
                        <ResilientImage
                          src={bat.imageSrc}
                          alt={bat.imageAlt}
                          fallbackTitle={bat.modelName}
                          className="w-full h-full object-contain group-hover:scale-[1.05] transition-transform duration-200"
                        />
                        <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#061A40]/85 text-white text-[10px] font-mono font-semibold shadow-xs group-hover:bg-[#0052CC] transition-colors">
                          <Eye className="w-3 h-3" aria-hidden="true" />
                          Preview
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-600 dark:text-sky-300">
                        <span className="font-bold text-[#091E42] dark:text-sky-200">{bat.brand}</span>
                        <span>{bat.capacityBand}</span>
                      </div>
                      <h4 className="font-display text-xs sm:text-sm font-bold text-[#091E42] dark:text-white leading-snug mt-0.5 line-clamp-2 min-h-[2.4rem] group-hover:text-[#0052CC] dark:group-hover:text-sky-300 transition-colors">
                        {bat.modelName}
                      </h4>
                    </button>

                    <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-1">
                      {bat.capacityRating}
                    </p>
                    <p
                      title={batIndicator.tooltip}
                      className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                    >
                      <BatteryCharging
                        className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{batIndicator.label}</span>
                    </p>

                    <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-sky-400/15 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">
                          Store
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {bat.synsolarisePrice}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          Market
                        </span>
                        <span className="font-mono text-[10px] text-slate-600 dark:text-slate-300 tabular-nums">
                          {bat.onlinePortalRate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Prominent Direct Purchase Controls: Add to Cart + Buy Now */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-sky-400/15 space-y-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      {qtyInCart > 0 ? (
                        <div className="inline-flex items-center justify-between min-h-[40px] rounded-full border border-emerald-700 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 overflow-hidden px-1">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${bat.modelName}`}
                            onClick={() => onUpdateCartQty(bat.id, qtyInCart - 1)}
                            className="p-1.5 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900 rounded-full cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="font-mono text-xs font-bold text-[#091E42] dark:text-white tabular-nums">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${bat.modelName}`}
                            onClick={() => onUpdateCartQty(bat.id, qtyInCart + 1)}
                            className="p-1.5 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900 rounded-full cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddWithFeedback(bat.id)}
                          className="btn-solar-primary inline-flex items-center justify-center gap-1 px-2.5 min-h-[40px] text-xs font-bold rounded-full whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Add to Cart</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onBuyNow(bat.id)}
                        className="btn-solar-amber inline-flex items-center justify-center gap-1 px-2.5 min-h-[40px] text-xs font-bold rounded-full whitespace-nowrap cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Buy Now</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInspectFeaturedBattery(bat)}
                      className="w-full inline-flex items-center justify-center gap-1 py-1 text-[11px] font-semibold text-[#0052CC] dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      <span>Locate in Catalog</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Storefront Toolbar: Arranged Tabs (Category · Capacity · Brands) + Search */}
        <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#08162B] p-4 sm:p-5 mb-6 space-y-3.5 shadow-sm">
          {/* Row 1: Category Tabs with Live Counts + Search Box + Match Count */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter hardware category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0F2747] border border-slate-200 dark:border-sky-400/25 rounded-lg self-start"
            >
              {EQUIPMENT_PRODUCT_TYPES.map((typeOption) => {
                const isActive = activeType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      handleSelectType(typeOption);
                      setSpotlightProductIndex(0);
                    }}
                    className={`interactive-tile-lift inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white dark:bg-sky-600 shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-[#133159]'
                    }`}
                  >
                    {typeOption === 'Inverters' && (
                      <SmartEquipmentIcon kind="inverter" className="w-4 h-4 shrink-0" />
                    )}
                    {typeOption === 'Batteries' && (
                      <SmartEquipmentIcon kind="battery" className="w-4 h-4 shrink-0" />
                    )}
                    {typeOption === 'Power Banks' && (
                      <BatteryCharging className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{typeOption}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-amber-300' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      ({typeCounts[typeOption]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:max-w-md lg:justify-end">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search model, kW, kWh, brand..."
                  aria-label="Search inverters and batteries"
                  className="w-full pl-9 pr-8 py-2 min-h-[38px] text-xs sm:text-sm bg-slate-50 dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-emerald-400"
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                {filteredProducts.length} listed
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveType('All');
                    setActiveBrand('All');
                    setActiveCapacity('All');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-[#0052CC] dark:text-sky-300 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Capacity Range Selector (Power Banks, 1.5–25 kW Hybrids & 2.5–16 kWh Batteries) */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-sky-400/15">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">
              Capacity:
            </span>
            {visibleCapacityBands.map((band) => {
              const isActive = activeCapacity === band;
              return (
                <button
                  key={band}
                  type="button"
                  onClick={() => {
                    setActiveCapacity(band);
                    setExpandedProductId(null);
                  }}
                  className={`interactive-tile-lift px-2.5 py-1.5 rounded-md font-mono text-xs font-semibold cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white dark:bg-sky-600'
                      : 'bg-slate-50 dark:bg-[#0F2747] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-sky-400/20 hover:border-emerald-700 dark:hover:border-emerald-400'
                  }`}
                >
                  {band === 'All' ? 'All Ratings' : band}
                </button>
              );
            })}
          </div>

          {/* Row 3: Official Brand Logo Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-sky-400/15">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1.5">
              Brands:
            </span>
            {EQUIPMENT_BRAND_FILTERS.map((brandOption) => {
              const isActive = activeBrand === brandOption;
              return (
                <button
                  key={brandOption}
                  type="button"
                  onClick={() => handleSelectBrand(brandOption)}
                  className={`interactive-tile-lift inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md cursor-pointer ${
                    isActive
                      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                      : 'bg-slate-50 dark:bg-[#0F2747] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-sky-400/20 hover:border-emerald-700'
                  }`}
                >
                  {brandOption !== 'All' && <BrandEmblemIcon brand={brandOption} />}
                  <span>{brandOption === 'All' ? 'All Brands' : brandOption}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Listed Product Image Browser (Previous / Next + Preview + Add to Cart) */}
        {spotlightProduct && (
          <div className="card-surface-gradient rounded-2xl border border-[#0052CC]/25 dark:border-sky-400/30 p-4 sm:p-5 mb-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-slate-200 dark:border-sky-400/15">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400 tabular-nums">
                  Listed Product Image Browser · Item {safeSpotlightIndex + 1} of{' '}
                  {filteredProducts.length}
                </p>
                <h4 className="font-display text-sm sm:text-base font-bold text-[#091E42] dark:text-white mt-0.5">
                  Step Previous / Next to View Product Images &amp; Add Directly to Cart
                </h4>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={filteredProducts.length <= 1}
                  onClick={() => stepSpotlightProduct(-1)}
                  className="btn-glass-premium inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-bold text-[#091E42] dark:text-white disabled:opacity-45 whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#0052CC] dark:text-sky-300" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={filteredProducts.length <= 1}
                  onClick={() => stepSpotlightProduct(1)}
                  className="btn-glass-premium inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-bold text-[#091E42] dark:text-white disabled:opacity-45 whitespace-nowrap cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4 text-[#0052CC] dark:text-sky-300" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-4">
                <button
                  type="button"
                  onClick={() => setPreviewProductId(spotlightProduct.id)}
                  aria-label={`Open full preview of ${spotlightProduct.modelName}`}
                  className="w-full relative aspect-[4/3] rounded-xl bg-white border border-slate-200 dark:border-sky-400/25 p-3 flex items-center justify-center overflow-hidden group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
                >
                  <ResilientImage
                    key={spotlightProduct.imageSrc}
                    src={spotlightProduct.imageSrc}
                    alt={spotlightProduct.imageAlt}
                    fallbackTitle={spotlightProduct.modelName}
                    className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#061A40]/88 text-white text-[11px] font-mono font-semibold group-hover:bg-[#0052CC] transition-colors">
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    Full Preview
                  </span>
                </button>
              </div>

              <div className="md:col-span-8 flex flex-col justify-between gap-3">
                {(() => {
                  const spotlightIndicator = getBatteryCapacityIndicator(spotlightProduct);
                  return (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <BrandMarkLogo brand={spotlightProduct.brand} compact />
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                        {spotlightProduct.capacityRating}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#0052CC] dark:text-sky-300">
                        {formatPlatformLabel(spotlightProduct.voltagePlatform)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        title={spotlightIndicator.tooltip}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                      >
                        <BatteryCharging
                          className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{spotlightIndicator.label}</span>
                      </span>
                    </div>
                  );
                })()}

                <div>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-[#091E42] dark:text-white leading-snug">
                    {spotlightProduct.modelName}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {spotlightProduct.technicalSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 py-2.5 px-3.5 rounded-xl bg-slate-50 dark:bg-[#061121] border border-slate-200 dark:border-sky-400/20">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      SYNSOLARISE Price
                    </span>
                    <span className="font-mono text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {spotlightProduct.synsolarisePrice}
                    </span>
                  </div>
                  <div className="border-l border-slate-200 dark:border-sky-400/20 pl-4">
                    <span className="block text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Online Portal Range
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      {spotlightProduct.onlinePortalRate}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAddWithFeedback(spotlightProduct.id)}
                    className="btn-solar-primary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-bold rounded-full whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {(cartItems[spotlightProduct.id] ?? 0) > 0
                        ? `Add Another (${cartItems[spotlightProduct.id]} in Cart)`
                        : 'Add to Cart'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onBuyNow(spotlightProduct.id)}
                    className="btn-solar-amber inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-bold rounded-full whitespace-nowrap cursor-pointer"
                  >
                    <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Buy Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewProductId(spotlightProduct.id)}
                    className="btn-glass-premium inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs font-semibold text-[#0052CC] dark:text-sky-200 rounded-full whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>View Full Image &amp; Specs</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Store Layout: Product Grid + Docked Interactive Shopping Cart */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Store Catalog Cards */}
          <div className="xl:col-span-8">
            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0F2747] p-8 text-center">
                <p className="font-display text-base font-bold text-[#0B1F3A] dark:text-white">
                  No products matched your current filter combination.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveType('All');
                    setActiveBrand('All');
                    setActiveCapacity('All');
                    setSearchQuery('');
                  }}
                  className="btn-solar-primary mt-3 inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                >
                  Reset Store Filters
                </button>
              </div>
            ) : (
              <VirtualizedProductGrid
                items={filteredProducts}
                expandedId={expandedProductId}
                jumpTargetId={jumpTargetId}
                onJumpHandled={() => setJumpTargetId(null)}
                renderItem={(item, idx) => {
                  const qtyInCart = cartItems[item.id] ?? 0;
                  const isInCart = qtyInCart > 0;
                  const isExpanded = expandedProductId === item.id;
                  const isBlueAccent = idx % 2 === 0;
                  const detailPanelId = `product-accordion-${item.id}`;
                  const capacityIndicator = getBatteryCapacityIndicator(item);

                  return (
                    <article
                      key={item.id}
                      id={`catalog-card-${item.id}`}
                      className={`card-surface-gradient card-interactive-lift rounded-xl border overflow-hidden flex flex-col ${
                        isInCart
                          ? 'border-emerald-700 dark:border-emerald-400 ring-2 ring-emerald-700/20 dark:ring-emerald-400/25'
                          : isExpanded
                          ? 'border-[#0052CC] dark:border-sky-400'
                          : 'border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC]'
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className={`h-1.5 w-full ${
                          isBlueAccent
                            ? 'bg-gradient-to-r from-[#091E42] via-[#0052CC] to-[#15803D] dark:from-sky-400 dark:via-[#0052CC] dark:to-emerald-400'
                            : 'bg-gradient-to-r from-[#15803D] via-[#0052CC] to-[#F59E0B] dark:from-emerald-400 dark:via-sky-400 dark:to-amber-400'
                        }`}
                      />

                      <div className="p-4 sm:p-5">
                        {/* Top Header: Brand Logo + Platform Tag + Expand (+/-) */}
                        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/80 dark:border-sky-400/15">
                          <div className="flex items-center gap-2 min-w-0">
                            <BrandMarkLogo brand={item.brand} compact />
                            {item.type === 'Power Banks' ? (
                              <BatteryCharging
                                className="w-4 h-4 text-[#0052CC] dark:text-sky-300 shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <SmartEquipmentIcon
                                kind={
                                  item.voltagePlatform === 'HV'
                                    ? 'hv-battery'
                                    : item.type === 'Inverters'
                                    ? 'inverter'
                                    : 'battery'
                                }
                                className="w-4 h-4 text-emerald-700 dark:text-sky-300 shrink-0"
                              />
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`Preview ${item.modelName} image`}
                              onClick={() => setPreviewProductId(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-md border bg-slate-50 dark:bg-[#061121] text-[#0052CC] dark:text-sky-300 border-slate-300 dark:border-sky-400/30 hover:border-[#0052CC] text-[11px] font-mono font-semibold transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Preview</span>
                            </button>
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-controls={detailPanelId}
                              aria-label={
                                isExpanded
                                  ? `Collapse ${item.modelName} specifications`
                                  : `Expand ${item.modelName} specifications`
                              }
                              onClick={() =>
                                setExpandedProductId((prev) =>
                                  prev === item.id ? null : item.id
                                )
                              }
                              className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-md border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                                isExpanded
                                  ? 'bg-[#091E42] text-white border-[#091E42] dark:bg-[#0052CC]'
                                  : 'bg-slate-50 dark:bg-[#061121] text-[#091E42] dark:text-sky-300 border-slate-300 dark:border-sky-400/30 hover:border-[#0052CC]'
                              }`}
                            >
                              {isExpanded ? (
                                <>
                                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Hide</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Specs</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Product Photo & Title -> Opens Interactive Product Image Preview */}
                        <button
                          type="button"
                          onClick={() => setPreviewProductId(item.id)}
                          className="w-full text-left group cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
                        >
                          <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden border border-slate-200 dark:border-sky-400/20 bg-white mb-3 p-3 flex items-center justify-center">
                            <ResilientImage
                              src={item.imageSrc}
                              alt={item.imageAlt}
                              fallbackTitle={item.modelName}
                              className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-[1.04]"
                            />
                            {isInCart && (
                              <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[10px] font-mono font-bold shadow-xs tabular-nums">
                                <Check className="w-3 h-3" aria-hidden="true" />
                                {qtyInCart} in Cart
                              </span>
                            )}
                            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#061A40]/85 text-white text-[11px] font-mono font-semibold shadow-sm group-hover:bg-[#0052CC] transition-colors">
                              <Eye className="w-3 h-3" aria-hidden="true" />
                              Preview Image
                            </span>
                          </div>

                          <h3 className="font-display text-base font-bold text-[#091E42] dark:text-white leading-snug line-clamp-2 min-h-[2.75rem] group-hover:text-[#0052CC] dark:group-hover:text-sky-300 transition-colors">
                            {item.modelName}
                          </h3>
                        </button>

                        {/* Capacity + Compatibility & Lifespan / DoD Indicator */}
                        <div className="mt-2 space-y-1.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                              {item.capacityRating}
                            </span>
                            <span className="font-mono text-[11px] text-[#0052CC] dark:text-sky-300">
                              {formatPlatformLabel(item.voltagePlatform)}
                            </span>
                          </div>
                          <div
                            title={capacityIndicator.tooltip}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-800 dark:text-emerald-300"
                          >
                            <BatteryCharging
                              className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{capacityIndicator.label}</span>
                          </div>
                        </div>

                        {/* Late-2026 Price Comparison Box */}
                        <div className="mt-2.5 rounded-lg border border-slate-200 dark:border-sky-400/20 bg-[#F8FAFC] dark:bg-[#061121] px-3 py-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                              Store Rate (2026)
                            </span>
                            <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                              {item.synsolarisePrice}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-2 mt-1 pt-1 border-t border-slate-200/70 dark:border-sky-400/15">
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              Online Portals
                            </span>
                            <span className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                              {item.onlinePortalRate}
                            </span>
                          </div>
                        </div>

                        {/* Prominent Direct E-Commerce Purchase Row: Add to Cart (or Qty Stepper) + Buy Now */}
                        <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-sky-400/15 grid grid-cols-2 gap-2.5">
                          {isInCart ? (
                            <div className="inline-flex items-center justify-between min-h-[44px] rounded-full border border-emerald-700 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 overflow-hidden px-1">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.modelName}`}
                                onClick={() => onUpdateCartQty(item.id, qtyInCart - 1)}
                                className="p-2 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900 rounded-full cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <span className="px-1 font-mono text-xs font-bold text-[#091E42] dark:text-white tabular-nums">
                                {qtyInCart}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.modelName}`}
                                onClick={() => onUpdateCartQty(item.id, qtyInCart + 1)}
                                className="p-2 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900 rounded-full cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddWithFeedback(item.id)}
                              className="btn-solar-primary inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] text-xs sm:text-sm font-bold rounded-full whitespace-nowrap cursor-pointer"
                            >
                              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Add to Cart</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onBuyNow(item.id)}
                            className="btn-solar-amber inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] text-xs sm:text-sm font-bold rounded-full whitespace-nowrap cursor-pointer"
                          >
                            <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Buy Now</span>
                          </button>
                        </div>

                        {/* Collapsible Expanded Specs Panel */}
                        {isExpanded && (
                          <div
                            id={detailPanelId}
                            className="mt-4 pt-4 border-t border-emerald-700/20 dark:border-sky-400/20 space-y-3"
                          >
                            <div>
                              <p className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                {item.seriesCategory}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                                {item.technicalSummary}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                                {item.priceNote}
                              </p>
                            </div>

                            <ul className="space-y-1">
                              {item.highlights.map((point, ptIdx) => {
                                const useGreen = (idx + ptIdx) % 2 === 0;
                                return (
                                  <PointDetailItem
                                    key={point}
                                    compact
                                    tone={useGreen ? 'emerald' : 'blue'}
                                    label={point}
                                    detailText={getPointDetailText(point, item.modelName)}
                                    leadingIcon={
                                      <span
                                        aria-hidden="true"
                                        className={`mt-0.5 w-3.5 h-3.5 rounded-full inline-flex items-center justify-center shrink-0 border ${
                                          useGreen
                                            ? 'bg-emerald-700/12 border-emerald-700/40 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-400/50 dark:text-emerald-300'
                                            : 'bg-blue-900/10 border-blue-800/35 text-[#0B1F3A] dark:bg-sky-500/20 dark:border-sky-400/50 dark:text-sky-300'
                                        }`}
                                      >
                                        <Check className="w-2 h-2 stroke-[3]" />
                                      </span>
                                    }
                                  />
                                );
                              })}
                            </ul>

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
                              <a
                                href={buildWhatsappProductHref(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Buy Direct on WhatsApp
                              </a>
                              <button
                                type="button"
                                onClick={() => onInquireEquipment(item)}
                                className="btn-glass-premium inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-semibold text-[#0B1F3A] dark:text-sky-200 whitespace-nowrap cursor-pointer"
                              >
                                Full Install Quote
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                }}
              />
            )}
          </div>

          {/* Interactive Saved Selection & WhatsApp Order Cart Sidebar */}
          <aside
            id="store-cart"
            className="card-surface-gradient card-interactive-lift xl:col-span-4 xl:sticky xl:top-6 rounded-2xl border-2 border-emerald-700/35 dark:border-sky-400/35 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-[#0B1F3A] to-emerald-800 px-5 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-emerald-300" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-bold leading-tight">
                    Your Order Cart
                  </h3>
                  <p className="font-mono text-[11px] text-emerald-200">
                    {totalCartUnits} {totalCartUnits === 1 ? 'unit' : 'units'} saved
                  </p>
                </div>
              </div>

              {cartEntries.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-slate-200 hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {cartEntries.length === 0 ? (
                <div className="py-8 px-3 text-center rounded-xl border border-dashed border-slate-300 dark:border-sky-400/25 bg-slate-50/70 dark:bg-[#0F2747]/50">
                  <ShoppingCart
                    className="w-8 h-8 text-slate-400 dark:text-sky-400/60 mx-auto mb-2.5"
                    aria-hidden="true"
                  />
                  <p className="font-display text-sm font-bold text-[#0B1F3A] dark:text-white">
                    Your Hardware Cart Is Empty
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    Click <strong className="text-emerald-700 dark:text-emerald-400">Add to Cart</strong>{' '}
                    on any inverter and compatible battery to check voltage pairing and order via
                    WhatsApp.
                  </p>
                </div>
              ) : (
                <>
                  {/* Saved Cart Items */}
                  <ul className="divide-y divide-slate-200 dark:divide-sky-400/15 max-h-[340px] overflow-y-auto pr-1">
                    {cartEntries.map(({ product, qty }) => (
                      <li key={product.id} className="py-3 first:pt-0 last:pb-0 flex gap-3">
                        <button
                          type="button"
                          onClick={() => setPreviewProductId(product.id)}
                          aria-label={`Preview ${product.modelName} image`}
                          className="w-14 h-14 rounded-lg bg-white border border-slate-200 dark:border-sky-400/20 p-1 shrink-0 flex items-center justify-center hover:border-[#0052CC] cursor-pointer"
                        >
                          <ResilientImage
                            src={product.imageSrc}
                            alt={product.imageAlt}
                            fallbackTitle={product.modelName}
                            className="w-full h-full object-contain"
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display text-xs sm:text-sm font-bold text-[#0B1F3A] dark:text-white leading-snug">
                              {product.modelName}
                            </p>
                            <button
                              type="button"
                              onClick={() => onRemoveFromCart(product.id)}
                              aria-label={`Remove ${product.modelName} from cart`}
                              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {product.capacityRating} · {formatPlatformLabel(product.voltagePlatform)}
                          </p>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded border border-slate-300 dark:border-sky-400/30 bg-slate-50 dark:bg-[#0F2747]">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => onUpdateCartQty(product.id, qty - 1)}
                                className="px-2 py-1 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#133159] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <span className="px-2 font-mono text-xs font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => onUpdateCartQty(product.id, qty + 1)}
                                className="px-2 py-1 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#133159] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                              {formatPkr(product.unitPricePkr * qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Compatibility Status & Smart Battery/Inverter Pairing */}
                  <div
                    className={`rounded-xl border p-3 text-xs ${
                      cartCompatibility.status === 'mismatch'
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400/60 text-amber-900 dark:text-amber-200'
                        : cartCompatibility.status === 'ok'
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                        : 'bg-sky-50 dark:bg-sky-950/30 border-sky-400/40 text-[#0B1F3A] dark:text-sky-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {cartCompatibility.status === 'mismatch' ? (
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
                      ) : (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      )}
                      <p className="leading-snug font-medium">{cartCompatibility.message}</p>
                    </div>

                    {cartCompatibility.suggestedAddons.length > 0 && (
                      <div className="mt-2.5 pt-2.5 border-t border-sky-200/80 dark:border-sky-400/20 space-y-1.5">
                        {cartCompatibility.suggestedAddons.map((addon) => (
                          <div
                            key={addon.id}
                            className="flex items-center justify-between gap-2 bg-white dark:bg-[#0F2747] rounded-md px-2.5 py-1.5 border border-slate-200 dark:border-sky-400/20"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[11px] text-[#0B1F3A] dark:text-white truncate">
                                {addon.modelName}
                              </p>
                              <p className="font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                                {addon.synsolarisePrice}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddWithFeedback(addon.id)}
                              className="btn-solar-primary inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              Pair
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Subtotal + WhatsApp Purchase Action */}
                  <div className="pt-3 border-t border-slate-200 dark:border-sky-400/20 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Estimated Hardware Total
                      </span>
                      <span className="font-mono text-lg font-bold text-[#0B1F3A] dark:text-emerald-300 tabular-nums">
                        {formatPkr(totalCartPkr)}
                      </span>
                    </div>

                    <a
                      href={buildCartWhatsappHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp-premium w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] text-sm font-bold rounded-full"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Finalize Order on WhatsApp
                    </a>

                    <button
                      type="button"
                      onClick={onSyncCartToQuote}
                      className="btn-glass-premium w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-sky-200 rounded-full cursor-pointer"
                    >
                      Attach Cart to Installation Form
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>

        {(onOpenQuotations || onOpenReviews || onOpenSiteUpload) && (
          <div className="mt-8 rounded-xl border border-emerald-700/30 dark:border-emerald-400/30 bg-emerald-50/60 dark:bg-[#0B2336] px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                Turnkey Quotations · Client Reviews · Site Photo Uploads
              </p>
              <p className="font-display text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                Inspect BOQ quotation columns, read or add client reviews, or upload SYNSOLARISE site photos
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenQuotations && (
                <button
                  type="button"
                  onClick={onOpenQuotations}
                  className="btn-solar-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Quotations &amp; BOQs
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {onOpenReviews && (
                <button
                  type="button"
                  onClick={onOpenReviews}
                  className="btn-glass-premium inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-white rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Client Reviews
                </button>
              )}
              {onOpenSiteUpload && (
                <button
                  type="button"
                  onClick={onOpenSiteUpload}
                  className="btn-cobalt-glow inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Upload Site Pictures
                </button>
              )}
              {onOpenVideos && (
                <button
                  type="button"
                  onClick={onOpenVideos}
                  className="btn-glass-premium inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-red-700 dark:text-red-300 rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Work Videos
                </button>
              )}
              {onOpenLocationMap && (
                <button
                  type="button"
                  onClick={onOpenLocationMap}
                  className="btn-solar-amber inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Google Maps Location
                </button>
              )}
            </div>
          </div>
        )}

        {/* Collapsible Turnkey Rate Comparison & High-Demand Packages Bar */}
        <div
          id="equipment-demand"
          className="mt-6 rounded-2xl overflow-hidden border border-[#0B1F3A]/25 dark:border-sky-400/25 bg-white dark:bg-[#08162B]"
        >
          <button
            type="button"
            aria-expanded={showRatesComparison}
            onClick={() => setShowRatesComparison((prev) => !prev)}
            className="w-full bg-gradient-to-r from-[#0B1F3A] via-blue-900 to-emerald-800 px-5 py-4 sm:px-7 text-white flex items-center justify-between gap-4 text-left cursor-pointer"
          >
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                Turnkey Solar Packages &amp; Custom Demand
              </p>
              <h4 className="font-display text-base sm:text-lg font-bold text-white mt-0.5">
                Compare Full Turnkey Rates vs Online Portals or Request Any kW Capacity
              </h4>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/15 border border-white/25 font-mono text-xs font-semibold shrink-0">
              {showRatesComparison ? (
                <>
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  Collapse
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Expand Rates
                </>
              )}
            </span>
          </button>

          {showRatesComparison && (
            <div className="p-5 sm:p-7 bg-gradient-to-b from-blue-50/40 to-emerald-50/30 dark:from-[#0B1F3A] dark:to-[#071D26] space-y-7">
              {/* High-Demand Packages */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                {DEMAND_SPOTLIGHT_PACKAGES.map((pkg) => {
                  const isEmerald = pkg.accentTone === 'emerald';
                  const isExpanded = expandedDemandId === pkg.id;
                  const demandPanelId = `demand-accordion-${pkg.id}`;

                  return (
                    <article
                      key={pkg.id}
                      className={`card-surface-gradient card-interactive-lift rounded-xl border border-t-4 p-5 flex flex-col ${
                        isEmerald
                          ? 'border-emerald-700/30 dark:border-emerald-400/25 border-t-emerald-700 dark:border-t-emerald-400'
                          : 'border-blue-900/30 dark:border-sky-400/25 border-t-[#0B1F3A] dark:border-t-sky-400'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-semibold ${
                              isEmerald
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-blue-800 dark:text-sky-300'
                            }`}
                          >
                            {pkg.demandLabel}
                          </p>
                          <h4 className="font-display text-base font-bold text-[#0B1F3A] dark:text-white mt-1 leading-snug">
                            {pkg.title}
                          </h4>
                        </div>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={demandPanelId}
                          onClick={() =>
                            setExpandedDemandId((prev) =>
                              prev === pkg.id ? null : pkg.id
                            )
                          }
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md border bg-slate-50 dark:bg-[#08162B] text-[#0B1F3A] dark:text-sky-300 border-slate-300 dark:border-sky-400/30 hover:border-emerald-700 cursor-pointer shrink-0"
                        >
                          {isExpanded ? (
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <div className="mt-3 p-3 rounded-md bg-slate-50 dark:bg-[#08162B] border border-slate-200 dark:border-sky-400/20 flex items-center justify-between gap-3">
                        <p className="font-mono text-xs sm:text-sm font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                          {pkg.capacitySummary}
                        </p>
                        <SmartEquipmentIcon
                          kind={pkg.id.includes('ongrid') ? 'ongrid' : 'inverter'}
                          className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                        />
                      </div>

                      {isExpanded && (
                        <div
                          id={demandPanelId}
                          className="mt-4 pt-4 border-t border-slate-200/80 dark:border-sky-400/15 space-y-3"
                        >
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {pkg.configurationNote}
                          </p>
                          <ul className="space-y-1">
                            {pkg.specs.map((spec, specIdx) => (
                              <PointDetailItem
                                key={spec}
                                compact
                                tone={(isEmerald ? specIdx : specIdx + 1) % 2 === 0 ? 'emerald' : 'blue'}
                                label={spec}
                                detailText={getPointDetailText(spec, pkg.title)}
                              />
                            ))}
                          </ul>
                          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={buildWhatsappPackageHref(pkg)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold"
                            >
                              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              WhatsApp Package
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                onRequestCustomDemand(`${pkg.title} (${pkg.capacitySummary})`)
                              }
                              className="btn-glass-premium inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#0B1F3A] dark:text-sky-200 cursor-pointer"
                            >
                              Request Setup
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* Turnkey Comparison Table */}
              <div className="card-surface-gradient border border-blue-900/25 dark:border-sky-400/25 border-t-4 border-t-[#0B1F3A] dark:border-t-sky-400 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-400/15">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                    Turnkey System Benchmarks (Late 2026)
                  </p>
                  <h4 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                    SYNSOLARISE Turnkey Rates vs. Online Order Websites
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-[#08162B] border-b border-slate-200 dark:border-sky-400/20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                        <th className="py-3 px-4">Solar Solution</th>
                        <th className="py-3 px-4">Output &amp; Fit</th>
                        <th className="py-3 px-4">SYNSOLARISE Rate</th>
                        <th className="py-3 px-4">Online Portals</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-sky-400/15 text-xs sm:text-sm">
                      {SOLAR_SOLUTION_PRICE_COMPARISONS.map((sol) => (
                        <tr key={sol.id}>
                          <td className="py-3 px-4 align-top">
                            <p className="font-display font-bold text-[#0B1F3A] dark:text-white">
                              {sol.systemName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 max-w-xs">
                              {sol.includedScope}
                            </p>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <p className="font-mono font-semibold text-[#0B1F3A] dark:text-sky-300 tabular-nums">
                              {sol.dailyUnits}
                            </p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                              {sol.idealFor}
                            </p>
                          </td>
                          <td className="py-3 px-4 align-top font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                            {sol.synsolariseTurnkeyPrice}
                          </td>
                          <td className="py-3 px-4 align-top font-mono text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                            {sol.onlineOrderPortalRange}
                          </td>
                          <td className="py-3 px-4 align-top text-right">
                            <button
                              type="button"
                              onClick={() =>
                                onRequestCustomDemand(
                                  `${sol.systemName} (${sol.synsolariseTurnkeyPrice} benchmark)`
                                )
                              }
                              className="btn-cobalt-glow inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap cursor-pointer"
                            >
                              Select
                              <ArrowRight className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Custom On-Demand Request Bar */}
              <div className="card-surface-gradient border border-blue-900/25 dark:border-sky-400/25 border-t-4 border-t-emerald-700 dark:border-t-emerald-400 rounded-xl p-5">
                <h4 className="font-display text-base font-bold text-[#0B1F3A] dark:text-white pb-3 border-b border-slate-200 dark:border-sky-400/15">
                  Request Any Brand or kW / kWh Capacity On Demand
                </h4>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div>
                    <label
                      htmlFor="demand-type"
                      className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                    >
                      Equipment Type
                    </label>
                    <select
                      id="demand-type"
                      value={demandCategory}
                      onChange={(e) => setDemandCategory(e.target.value)}
                      className="w-full px-3 py-2 min-h-[40px] text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                    >
                      <option value="Hybrid Solar Inverter">Hybrid Solar Inverter</option>
                      <option value="All-in-One Solar Power Hub">All-in-One Solar Power Hub</option>
                      <option value="Portable Solar Power Bank / Station">Portable Solar Power Bank / Station</option>
                      <option value="48V / 51.2V Lithium Battery">48V / 51.2V Lithium Battery</option>
                      <option value="High-Voltage Battery Stack">High-Voltage Battery Stack</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="demand-brand"
                      className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                    >
                      Preferred Brand
                    </label>
                    <select
                      id="demand-brand"
                      value={demandBrand}
                      onChange={(e) => setDemandBrand(e.target.value)}
                      className="w-full px-3 py-2 min-h-[40px] text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                    >
                      {EQUIPMENT_BRAND_FILTERS.filter((b) => b !== 'All').map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="demand-capacity"
                      className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                    >
                      Capacity (kW / kWh)
                    </label>
                    <input
                      id="demand-capacity"
                      type="text"
                      value={demandCapacity}
                      onChange={(e) => setDemandCapacity(e.target.value)}
                      placeholder="e.g. 12 kW, 15 kWh"
                      className="w-full px-3 py-2 min-h-[40px] text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="demand-notes"
                      className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                    >
                      City / Note
                    </label>
                    <input
                      id="demand-notes"
                      type="text"
                      value={demandNotes}
                      onChange={(e) => setDemandNotes(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3 py-2 min-h-[40px] text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
                  <a
                    href={customDemandWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp-premium inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-full"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Send Demand on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => onRequestCustomDemand(customDemandSummary)}
                    className="btn-cobalt-glow inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Send to Inquiry Form
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Express Purchase & Cart Slide-Over Drawer */}
      {isCartDrawerOpen && onToggleCartDrawer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Express Checkout Cart Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/75"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#061121] h-full flex flex-col border-l border-slate-200 dark:border-sky-400/25 shadow-2xl">
            <div className="px-5 py-4 bg-gradient-to-r from-[#091E42] to-[#0052CC] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="w-5 h-5 text-amber-300" aria-hidden="true" />
                <div>
                  <span className="font-display font-bold text-base block leading-tight">
                    Express Hardware Checkout ({totalCartUnits})
                  </span>
                  <span className="font-mono text-[10px] text-sky-200">
                    Direct Order &amp; Turnkey Dispatch
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close cart drawer"
                onClick={() => onToggleCartDrawer(false)}
                className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartEntries.length === 0 ? (
                <p className="text-sm text-slate-600 dark:text-slate-300 text-center py-10">
                  No items saved yet. Click <strong className="text-emerald-700 dark:text-emerald-400">Add to Cart</strong> or{' '}
                  <strong className="text-orange-700 dark:text-amber-300">Buy Now</strong> on any inverter or battery.
                </p>
              ) : (
                <>
                  <ul className="divide-y divide-slate-200 dark:divide-sky-400/15">
                    {cartEntries.map(({ product, qty }) => (
                      <li key={product.id} className="py-3.5 flex gap-3 items-start">
                        <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 p-1 shrink-0 flex items-center justify-center">
                          <ResilientImage
                            src={product.imageSrc}
                            alt={product.imageAlt}
                            fallbackTitle={product.modelName}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-xs sm:text-sm font-bold text-[#091E42] dark:text-white leading-snug">
                            {product.modelName}
                          </p>
                          <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold mt-0.5 tabular-nums">
                            {formatPkr(product.unitPricePkr * qty)}
                          </p>
                          <div className="mt-2 inline-flex items-center rounded-md border border-slate-300 dark:border-sky-400/30 bg-slate-50 dark:bg-[#0B1B33]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${product.modelName}`}
                              onClick={() => onUpdateCartQty(product.id, qty - 1)}
                              className="px-2 py-1 text-[#091E42] dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#133159] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <span className="px-2.5 font-mono text-xs font-bold text-[#091E42] dark:text-white tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${product.modelName}`}
                              onClick={() => onUpdateCartQty(product.id, qty + 1)}
                              className="px-2 py-1 text-[#091E42] dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-[#133159] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${product.modelName}`}
                          onClick={() => onRemoveFromCart(product.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {cartCompatibility.message && (
                    <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-500/40 text-xs text-emerald-900 dark:text-emerald-200">
                      {cartCompatibility.message}
                    </div>
                  )}
                </>
              )}
            </div>

            {cartEntries.length > 0 && (
              <div className="p-5 border-t border-slate-200 dark:border-sky-400/20 space-y-2.5 bg-[#F8FAFC] dark:bg-[#0B1B33]">
                <div className="flex items-center justify-between text-sm font-bold text-[#091E42] dark:text-white">
                  <span>Estimated Total</span>
                  <span className="font-mono text-base tabular-nums">{formatPkr(totalCartPkr)}</span>
                </div>
                <a
                  href={buildCartWhatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-premium w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] text-sm font-bold rounded-full"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Buy &amp; Checkout on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onToggleCartDrawer(false);
                    onSyncCartToQuote();
                  }}
                  className="btn-glass-premium w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs font-semibold text-[#091E42] dark:text-sky-200 rounded-full cursor-pointer"
                >
                  Attach Order to Installation Form
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Image Preview & Quick-Buy Modal */}
      <ProductPreviewModal
        product={previewProduct}
        productsList={filteredProducts.length > 0 ? filteredProducts : INVERTERS_BATTERIES_CATALOG}
        cartItems={cartItems}
        onClose={() => setPreviewProductId(null)}
        onSelectProduct={(next) => setPreviewProductId(next.id)}
        onAddToCart={handleAddWithFeedback}
        onUpdateCartQty={onUpdateCartQty}
        onBuyNow={onBuyNow}
        onInquireEquipment={onInquireEquipment}
      />

      {/* Non-Intrusive Add-to-Cart Confirmation Toast */}
      {recentAddedProduct && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 max-w-sm rounded-2xl bg-[#061A40] text-white border border-emerald-400/60 shadow-2xl p-3.5 flex items-center gap-3"
        >
          <div className="w-11 h-11 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
            <ResilientImage
              src={recentAddedProduct.imageSrc}
              alt={recentAddedProduct.modelName}
              fallbackTitle={recentAddedProduct.brand}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              Added to Cart ({totalCartUnits})
            </p>
            <p className="font-display text-xs font-bold text-white truncate mt-0.5">
              {recentAddedProduct.modelName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecentAddedProduct(null);
              if (onToggleCartDrawer) {
                onToggleCartDrawer(true);
              } else {
                const cartEl = document.getElementById('store-cart');
                if (cartEl) {
                  rafScrollToY(
                    cartEl.getBoundingClientRect().top + (window.scrollY || 0) - 16,
                    600
                  );
                }
              }
            }}
            className="btn-solar-amber px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Cart
          </button>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setRecentAddedProduct(null)}
            className="text-slate-300 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
