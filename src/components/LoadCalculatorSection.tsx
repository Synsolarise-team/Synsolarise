import { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Calculator,
  Check,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  ShoppingCart,
  Sun,
  Zap,
} from 'lucide-react';
import {
  COMPANY_INFO,
  HOME_LOAD_APPLIANCES,
  HOME_LOAD_PRESETS,
  INVERTERS_BATTERIES_CATALOG,
  LOAD_APPLIANCE_CATEGORIES,
  type InverterBatteryProduct,
  type LoadApplianceCategory,
} from '../data/synsolariseData';
import { ResilientImage } from './ResilientImage';
import { BrandMarkLogo, SmartEquipmentIcon } from './SmartEquipmentIcon';
import { SectionHeadline } from './SectionHeadline';
import { rafScrollToElement, useInViewport } from '../utils/rafScroll';

interface LoadCalculatorSectionProps {
  selectedEquipmentIds: string[];
  onApplyLoadCalculation: (recommendedIds: string[], loadSummary: string) => void;
  onAddToCart?: (id: string) => void;
  onBuyNow?: (id: string) => void;
}

type BackupScope = 'essential' | 'full';

const BACKUP_HOURS_OPTIONS = [2, 4, 6, 8] as const;

interface ApplianceStepperCardProps {
  item: (typeof HOME_LOAD_APPLIANCES)[number];
  qty: number;
  onUpdateQty: (applianceId: string, delta: number) => void;
}

const ApplianceStepperCard = memo(function ApplianceStepperCard({
  item,
  qty,
  onUpdateQty,
}: ApplianceStepperCardProps) {
  const isSelected = qty > 0;
  const lineWatts = qty * item.watts;

  return (
    <div
      className={`card-surface-gradient card-interactive-lift rounded-xl border p-4 flex flex-col justify-between ${
        isSelected
          ? 'border-emerald-700/60 dark:border-emerald-400/60 ring-1 ring-emerald-700/20 dark:ring-emerald-400/25'
          : 'border-slate-200 dark:border-sky-400/20'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {item.category}
          </p>
          <h4 className="font-display text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white mt-0.5">
            {item.name}
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {item.note}
          </p>
        </div>
        <span className="font-mono text-xs font-bold text-[#0B1F3A] dark:text-sky-300 bg-white dark:bg-[#08162B] border border-slate-200 dark:border-sky-400/25 px-2 py-1 rounded-md shrink-0 tabular-nums">
          {item.watts} W
        </span>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-sky-400/15 flex items-center justify-between gap-3">
        <span className="font-mono text-xs font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">
          {isSelected ? `= ${lineWatts.toLocaleString()} W` : 'Not selected'}
        </span>

        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onUpdateQty(item.id, -1)}
            disabled={qty === 0}
            aria-label={`Decrease quantity of ${item.name}`}
            className="interactive-tile-lift inline-flex items-center justify-center w-9 h-9 rounded-full border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#08162B] text-[#0B1F3A] dark:text-white hover:border-emerald-700 dark:hover:border-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="w-8 text-center font-mono text-sm font-bold text-[#0B1F3A] dark:text-white tabular-nums"
          >
            {qty}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQty(item.id, 1)}
            aria-label={`Increase quantity of ${item.name}`}
            className="interactive-tile-lift inline-flex items-center justify-center w-9 h-9 rounded-full border border-emerald-700/40 dark:border-emerald-400/40 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
});

export function LoadCalculatorSection({
  selectedEquipmentIds,
  onApplyLoadCalculation,
  onAddToCart,
  onBuyNow,
}: LoadCalculatorSectionProps) {
  const calcSectionRef = useRef<HTMLElement | null>(null);
  const isCalcInView = useInViewport(calcSectionRef, '120px 0px 120px 0px');
  const [quantities, setQuantities] = useState<Record<string, number>>(
    HOME_LOAD_PRESETS[0].quantities
  );
  const [activePresetId, setActivePresetId] = useState<string>(HOME_LOAD_PRESETS[0].id);
  const [activeCategory, setActiveCategory] = useState<'All' | LoadApplianceCategory>('All');
  const [backupHours, setBackupHours] = useState<number>(4);
  const [backupScope, setBackupScope] = useState<BackupScope>('essential');
  const [pickedInverterId, setPickedInverterId] = useState<string | null>(null);
  const [pickedBatteryId, setPickedBatteryId] = useState<string | null>(null);
  const [addedToCartIds, setAddedToCartIds] = useState<Record<string, boolean>>({});

  const handleQuickAddToCart = useCallback(
    (productId: string) => {
      onAddToCart?.(productId);
      setAddedToCartIds((prev) => ({ ...prev, [productId]: true }));
      window.setTimeout(() => {
        setAddedToCartIds((prev) => ({ ...prev, [productId]: false }));
      }, 1500);
    },
    [onAddToCart]
  );

  const handleUpdateQty = useCallback((applianceId: string, delta: number) => {
    setActivePresetId('');
    setQuantities((prev) => {
      const current = prev[applianceId] ?? 0;
      const next = Math.max(0, Math.min(50, current + delta));
      return { ...prev, [applianceId]: next };
    });
  }, []);

  const handleApplyPreset = (presetId: string, presetQuantities: Record<string, number>) => {
    setActivePresetId(presetId);
    setQuantities({ ...presetQuantities });
    setPickedInverterId(null);
    setPickedBatteryId(null);
  };

  const handleResetAll = () => {
    setActivePresetId('');
    setQuantities({});
    setPickedInverterId(null);
    setPickedBatteryId(null);
  };

  const visibleAppliances = useMemo(() => {
    if (activeCategory === 'All') {
      return HOME_LOAD_APPLIANCES;
    }
    return HOME_LOAD_APPLIANCES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const calculation = useMemo(() => {
    let totalRunningWatts = 0;
    let maxSurgeAdditionWatts = 0;
    let totalItemCount = 0;
    const activeLines: { name: string; qty: number; watts: number; lineWatts: number }[] = [];

    for (const item of HOME_LOAD_APPLIANCES) {
      const qty = quantities[item.id] ?? 0;
      if (qty > 0) {
        const lineWatts = qty * item.watts;
        totalRunningWatts += lineWatts;
        totalItemCount += qty;
        const surgeFactor = item.surgeMultiplier ?? 1;
        const surgeDelta = item.watts * (surgeFactor - 1);
        if (surgeDelta > maxSurgeAdditionWatts) {
          maxSurgeAdditionWatts = surgeDelta;
        }
        activeLines.push({
          name: item.name,
          qty,
          watts: item.watts,
          lineWatts,
        });
      }
    }

    const totalRunningKw = totalRunningWatts / 1000;
    // Hybrid inverter sizing includes 25% continuous headroom + motor startup margin
    const designLoadWatts = totalRunningWatts * 1.25 + maxSurgeAdditionWatts * 0.5;
    const designLoadKw = designLoadWatts / 1000;

    let tierLabel = 'Select home appliances';
    let hybridCapacityLabel = '—';
    let pvArrayLabel = '—';
    let panelEstimate = '—';
    let dailySolarUnitsLabel = '—';
    let inverterIds: string[] = [];

    if (totalRunningWatts > 0) {
      if (designLoadKw <= 4.2) {
        tierLabel = 'Light Residential Hybrid (5 kW – 6 kW)';
        hybridCapacityLabel = '5 kW – 6 kW Hybrid';
        pvArrayLabel = '6 kW – 7 kW PV Array';
        panelEstimate = '10 – 12 × 585W Bifacial';
        dailySolarUnitsLabel = '~24 – 28 Units / Day';
        inverterIds = [
          'itel-6kw-sparta-hybrid',
          'goodwe-6kw-es-hybrid',
          'solis-6kw-s6-hybrid',
          'nitrox-6kw-5g-hybrid',
          'knox-6kw-krypton-hybrid',
          'crown-6kw-york-hybrid',
        ];
      } else if (designLoadKw <= 6.4) {
        tierLabel = 'Standard Home Hybrid (6 kW – 6.6 kW)';
        hybridCapacityLabel = '6 kW – 6.6 kW Hybrid';
        pvArrayLabel = '7.5 kW – 8.5 kW PV Array';
        panelEstimate = '13 – 15 × 585W Bifacial';
        dailySolarUnitsLabel = '~30 – 35 Units / Day';
        inverterIds = [
          'goodwe-6kw-es-hybrid',
          'solis-6kw-s6-hybrid',
          'nitrox-6kw-5g-hybrid',
          'itel-6kw-sparta-hybrid',
          'knox-6kw-krypton-hybrid',
          'crown-6kw-york-hybrid',
        ];
      } else if (designLoadKw <= 10.5) {
        tierLabel = 'Full-Home Hybrid (8 kW – 10 kW)';
        hybridCapacityLabel = designLoadKw <= 8.2 ? '8 kW – 10 kW Hybrid' : '10 kW Hybrid';
        pvArrayLabel = '10 kW – 13 kW PV Array';
        panelEstimate = '18 – 22 × 585W Bifacial';
        dailySolarUnitsLabel = '~42 – 54 Units / Day';
        inverterIds = [
          'itel-8kw-hybrid',
          'goodwe-8kw-es-lv-hybrid',
          'solis-8kw-s6-hybrid',
          'goodwe-10kw-es-lv-hybrid',
          'solis-10kw-s6-lv-hybrid',
          'nitrox-10kw-5g-hybrid',
          'knox-10kw-hybrid',
          'crown-10kw-hybrid',
        ];
      } else {
        tierLabel = 'Heavy Residential / Commercial 3-Phase Hybrid (12–15 kW+)';
        hybridCapacityLabel = '12 kW – 15 kW+ 3-Phase LV Hybrid';
        pvArrayLabel = '16 kW – 24+ kW PV Array';
        panelEstimate = '28 – 42 × 585W Bifacial';
        dailySolarUnitsLabel = '~65 – 95+ Units / Day';
        inverterIds = [
          'solis-15kw-s6-lv-hybrid',
          'solis-12kw-s6-lv-hybrid',
          'itel-12kw-ip66-3p-hybrid',
          'nitrox-10kw-5g-hybrid',
          'solis-10kw-s6-lv-hybrid',
          'goodwe-10kw-es-lv-hybrid',
          'knox-10kw-hybrid',
          'crown-10kw-hybrid',
        ];
      }
    }

    const backupFactor = backupScope === 'essential' ? 0.6 : 1.0;
    const backupLoadKw = totalRunningKw * backupFactor;
    // LiFePO4 90% usable Depth of Discharge + 94% inverter efficiency factor
    const requiredBatteryKwh =
      totalRunningWatts > 0 ? (backupLoadKw * backupHours) / (0.9 * 0.94) : 0;

    let recommendedBankLabel = '—';
    let batteryIds: string[] = [];

    if (totalRunningWatts > 0) {
      if (requiredBatteryKwh <= 5.5) {
        recommendedBankLabel = '5.12 kWh LiFePO4 (51.2V 100Ah)';
        batteryIds = ['itel-5kwh-lithium', 'pylontech-lv-us3000c-up5000', 'crown-5kwh-lithium'];
      } else if (requiredBatteryKwh <= 11.5) {
        recommendedBankLabel = '10.24 kWh LiFePO4 (51.2V 200Ah / 2×5 kWh)';
        batteryIds = ['itel-10kwh-lithium', 'pylontech-lv-us3000c-up5000', 'crown-5kwh-lithium'];
      } else if (requiredBatteryKwh <= 17.5) {
        recommendedBankLabel = '15.36 – 16.07 kWh LiFePO4 Bank';
        batteryIds = ['itel-16kwh-lithium', 'pylontech-lv-us3000c-up5000'];
      } else {
        recommendedBankLabel = '20+ kWh Modular Rack / High-Voltage ESS';
        batteryIds = ['pylontech-hv-rack-stack', 'itel-16kwh-lithium'];
      }
    }

    const catalogById = new Map<string, InverterBatteryProduct>(
      INVERTERS_BATTERIES_CATALOG.map((p) => [p.id, p])
    );

    const suggestedInverters = inverterIds
      .map((id) => catalogById.get(id))
      .filter((item): item is InverterBatteryProduct => Boolean(item));

    const suggestedBatteries = batteryIds
      .map((id) => catalogById.get(id))
      .filter((item): item is InverterBatteryProduct => Boolean(item));

    return {
      totalRunningWatts,
      totalRunningKw,
      designLoadKw,
      totalItemCount,
      activeLines,
      tierLabel,
      hybridCapacityLabel,
      pvArrayLabel,
      panelEstimate,
      dailySolarUnitsLabel,
      requiredBatteryKwh,
      recommendedBankLabel,
      suggestedInverters,
      suggestedBatteries,
    };
  }, [quantities, backupHours, backupScope]);

  const effectiveInverter = useMemo(() => {
    if (calculation.suggestedInverters.length === 0) return null;
    return (
      calculation.suggestedInverters.find((i) => i.id === pickedInverterId) ??
      calculation.suggestedInverters[0]
    );
  }, [calculation.suggestedInverters, pickedInverterId]);

  const effectiveBattery = useMemo(() => {
    if (calculation.suggestedBatteries.length === 0) return null;
    return (
      calculation.suggestedBatteries.find((b) => b.id === pickedBatteryId) ??
      calculation.suggestedBatteries[0]
    );
  }, [calculation.suggestedBatteries, pickedBatteryId]);

  const buildLoadReportSummary = () => {
    if (calculation.totalRunningWatts === 0) {
      return '';
    }
    const itemsText = calculation.activeLines
      .map((l) => `${l.qty}× ${l.name} (${l.lineWatts}W)`)
      .join(', ');
    const invText = effectiveInverter ? effectiveInverter.modelName : calculation.hybridCapacityLabel;
    const batText = effectiveBattery ? effectiveBattery.modelName : calculation.recommendedBankLabel;

    return [
      `Home Load Calculation: ${calculation.totalRunningWatts.toLocaleString()} W (${calculation.totalRunningKw.toFixed(2)} kW running)`,
      `Recommended Hybrid System: ${calculation.hybridCapacityLabel} · ${calculation.pvArrayLabel}`,
      `Backup Requirement: ${backupHours} hrs (${backupScope === 'essential' ? 'Essential Load' : 'Full Load'}) → ~${calculation.requiredBatteryKwh.toFixed(1)} kWh LiFePO4`,
      `Preferred Inverter: ${invText}`,
      `Preferred Lithium Battery: ${batText}`,
      `Selected Appliances: ${itemsText}`,
    ].join(' | ');
  };

  const whatsappCalculationHref = useMemo(() => {
    if (calculation.totalRunningWatts === 0) {
      return COMPANY_INFO.whatsappHref;
    }
    const lines = [
      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}),`,
      `I calculated my home solar load on your website:`,
      `• Running Load: ${calculation.totalRunningWatts.toLocaleString()} W (${calculation.totalRunningKw.toFixed(2)} kW)`,
      `• Recommended Hybrid Capacity: ${calculation.hybridCapacityLabel}`,
      `• Suggested Solar Array: ${calculation.pvArrayLabel} (${calculation.panelEstimate})`,
      `• Lithium Backup Needed (${backupHours} hrs): ~${calculation.requiredBatteryKwh.toFixed(1)} kWh`,
      effectiveInverter ? `• Selected Inverter Brand: ${effectiveInverter.modelName}` : '',
      effectiveBattery ? `• Selected Lithium Battery: ${effectiveBattery.modelName}` : '',
      `• Home Equipment: ${calculation.activeLines
        .map((l) => `${l.qty}x ${l.name}`)
        .join(', ')}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(lines)}`;
  }, [calculation, backupHours, effectiveInverter, effectiveBattery]);

  const handleApplyToQuote = () => {
    if (calculation.totalRunningWatts === 0) return;
    const recommendedIds = [effectiveInverter?.id, effectiveBattery?.id].filter(
      (id): id is string => Boolean(id)
    );
    onApplyLoadCalculation(recommendedIds, buildLoadReportSummary());
  };

  return (
    <section
      ref={calcSectionRef}
      id="load-calculator"
      className={`relative synsolarise-canvas-bg border-b border-slate-200 dark:border-sky-400/20 py-14 lg:py-20 overflow-hidden transition-colors duration-200 ${
        !isCalcInView ? 'perf-paused' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Brand Navy, Cobalt Blue & Emerald Header Banner */}
        <div className="card-surface-dark-gradient card-interactive-lift relative rounded-2xl overflow-hidden text-white border border-sky-400/30 p-6 sm:p-10 mb-10">
          <svg
            aria-hidden="true"
            viewBox="0 0 1100 240"
            fill="none"
            className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
          >
            <path
              d="M0 190 H210 L270 130 H520 L585 75 H860 L930 35 H1100"
              stroke="#34D399"
              strokeWidth="2.5"
              strokeDasharray="18 12"
              className="animate-solar-dash"
            />
            <path
              d="M0 220 H320 L390 165 H680 L745 110 H1100"
              stroke="#38BDF8"
              strokeWidth="1.6"
              strokeDasharray="10 10"
              className="animate-solar-dash"
            />
            <circle cx="270" cy="130" r="5" fill="#38BDF8" />
            <circle cx="585" cy="75" r="6" fill="#34D399" />
            <circle cx="930" cy="35" r="5" fill="#F59E0B" />
          </svg>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <SectionHeadline
                tone="banner"
                kicker="Home Load & Hybrid Sizing Calculator"
              >
                Automatic{' '}
                <span className="text-amber-300">Inverter &amp; Battery</span>{' '}
                <span className="text-sky-300">Sizing</span>
              </SectionHeadline>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed mt-2.5">
                Pick your running home appliances below to compute exact kW capacity, PV array
                output, and purchase matching inverter &amp; LiFePO4 battery models directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => rafScrollToElement('load-equipment-grid')}
                className="btn-solar-amber inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-[#061121]" aria-hidden="true" />
                Size My Home Load
              </button>
            </div>
          </div>
        </div>

        {/* Preset Strip + Backup Configuration */}
        <div
          id="load-equipment-grid"
          className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-sky-400/20"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Quick Home Presets:
            </span>
            {HOME_LOAD_PRESETS.map((preset) => {
              const isCurrent = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset.id, preset.quantities)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-full cursor-pointer whitespace-nowrap ${
                    isCurrent
                      ? 'btn-cobalt-glow text-white'
                      : 'btn-glass-premium text-[#0B1F3A] dark:text-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleResetAll}
              className="btn-glass-premium inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-full text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-400 hover:border-rose-300 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear All (0 W)
            </button>
          </div>

          {/* Appliance Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter home appliances by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#08162B] border border-slate-200 dark:border-sky-400/20 rounded-lg self-start"
          >
            {(['All', ...LOAD_APPLIANCE_CATEGORIES] as const).map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat)}
                  className={`interactive-tile-lift px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white'
                  }`}
                >
                  {cat === 'All' ? 'All Appliances' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Streamlined Always-Visible Live Load Results Summary Bar */}
        <div
          aria-label="Streamlined Live Sizing Results"
          className="card-surface-dark-gradient card-interactive-lift mb-8 rounded-2xl border-2 border-emerald-600/35 dark:border-sky-400/35 p-4 sm:p-5 text-white"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 items-center">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Active Load
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
                {calculation.totalRunningWatts.toLocaleString()} W
              </p>
              <p className="font-mono text-[11px] text-sky-200 tabular-nums">
                {calculation.totalRunningKw.toFixed(2)} kW running
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
                Recommended Hybrid
              </p>
              <p className="font-display text-sm sm:text-base font-bold text-white leading-tight mt-0.5">
                {calculation.hybridCapacityLabel}
              </p>
              <p className="font-mono text-[11px] text-emerald-200 tabular-nums mt-0.5">
                Peak {calculation.designLoadKw.toFixed(1)} kW
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Suggested PV Array
              </p>
              <p className="font-mono text-sm sm:text-base font-bold text-white mt-0.5 tabular-nums">
                {calculation.pvArrayLabel}
              </p>
              <p className="font-mono text-[11px] text-slate-200 truncate">
                {calculation.panelEstimate}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
                LiFePO4 / BESS Need
              </p>
              <p className="font-mono text-sm sm:text-base font-bold text-white mt-0.5 tabular-nums">
                {calculation.totalRunningWatts > 0
                  ? `${calculation.requiredBatteryKwh.toFixed(1)} kWh`
                  : '—'}
              </p>
              <p className="font-mono text-[11px] text-emerald-200 truncate">
                {backupHours}h · {backupScope === 'essential' ? 'Essential' : 'Full'}
              </p>
            </div>

            <div className="col-span-2 sm:col-span-4 lg:col-span-1 flex lg:justify-end">
              <button
                type="button"
                onClick={handleApplyToQuote}
                disabled={calculation.totalRunningWatts <= 0}
                className="btn-solar-primary w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full disabled:opacity-45 disabled:cursor-not-allowed text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Send to Quote
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Main 12-Column Interactive Grid: Equipment Selector (7 cols) + Live Atomic Calculation & Brand Recommendations (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Home Appliance Stepper Cards */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] dark:text-white">
                1. Select Running Home Load Equipment
              </h3>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {calculation.totalItemCount} active {calculation.totalItemCount === 1 ? 'unit' : 'units'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {visibleAppliances.map((item) => (
                <ApplianceStepperCard
                  key={item.id}
                  item={item}
                  qty={quantities[item.id] ?? 0}
                  onUpdateQty={handleUpdateQty}
                />
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Atomic Calculation Readout & Lithium/Inverter Brand Suggestions */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-5">
            <div className="card-surface-gradient rounded-2xl border border-[#0B1F3A]/20 dark:border-sky-400/25 overflow-hidden">
              {/* Green-Blue Readout Header */}
              <div className="bg-gradient-to-r from-[#0B1F3A] via-[#0F2C50] to-emerald-800 px-6 py-5 text-white">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-emerald-300 font-semibold">
                    2. Automatic Load Sizing
                  </p>
                  <Zap className="w-4 h-4 text-sky-300" aria-hidden="true" />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] text-slate-300">Running Home Load</p>
                    <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mt-0.5">
                      {calculation.totalRunningWatts.toLocaleString()} W
                    </p>
                    <p className="font-mono text-xs text-emerald-300 tabular-nums">
                      {calculation.totalRunningKw.toFixed(2)} kW active
                    </p>
                  </div>
                  <div className="border-l border-white/15 pl-4">
                    <p className="text-[11px] text-slate-300">Recommended Hybrid</p>
                    <p className="font-display text-lg sm:text-xl font-bold text-sky-300 mt-0.5 leading-tight">
                      {calculation.hybridCapacityLabel}
                    </p>
                    <p className="font-mono text-[11px] text-slate-200 mt-1 tabular-nums">
                      {calculation.totalRunningWatts > 0
                        ? `Peak headroom: ${calculation.designLoadKw.toFixed(1)} kW`
                        : 'Add equipment to size'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* PV & Backup Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="card-surface-gradient card-interactive-lift group p-3.5 rounded-lg border border-slate-200 dark:border-sky-400/20">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <span className="icon-frame-emerald w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0">
                        <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      Suggested Solar Array
                    </div>
                    <p className="font-mono text-sm font-bold text-[#0B1F3A] dark:text-white mt-1.5 tabular-nums">
                      {calculation.pvArrayLabel}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {calculation.panelEstimate} · {calculation.dailySolarUnitsLabel}
                    </p>
                  </div>

                  <div className="card-surface-gradient card-interactive-lift group p-3.5 rounded-lg border border-slate-200 dark:border-sky-400/20">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A] dark:text-sky-300">
                      <span className="icon-frame-cobalt w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0">
                        <BatteryCharging className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      Lithium Storage Need
                    </div>
                    <p className="font-mono text-sm font-bold text-[#0B1F3A] dark:text-white mt-1.5 tabular-nums">
                      {calculation.totalRunningWatts > 0
                        ? `${calculation.requiredBatteryKwh.toFixed(1)} kWh LiFePO4`
                        : '—'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {calculation.recommendedBankLabel}
                    </p>
                  </div>
                </div>

                {/* Backup Hours & Mode Selector */}
                <div className="card-surface-gradient p-3.5 rounded-lg border border-slate-200 dark:border-sky-400/20 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                      Desired Battery Backup Duration
                    </span>
                    <div className="inline-flex items-center gap-1">
                      {BACKUP_HOURS_OPTIONS.map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => setBackupHours(hrs)}
                          className={`interactive-tile-lift px-2.5 py-1 text-xs font-mono font-semibold rounded-full cursor-pointer ${
                            backupHours === hrs
                              ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                              : 'bg-slate-100 dark:bg-[#0F2747] text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white'
                          }`}
                        >
                          {hrs}h
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-sky-400/15">
                    <span className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                      Backup Coverage Mode
                    </span>
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setBackupScope('essential')}
                        className={`interactive-tile-lift px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                          backupScope === 'essential'
                            ? 'bg-[#0B1F3A] text-white dark:bg-sky-600'
                            : 'bg-slate-100 dark:bg-[#0F2747] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Essential (~60%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setBackupScope('full')}
                        className={`interactive-tile-lift px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                          backupScope === 'full'
                            ? 'bg-[#0B1F3A] text-white dark:bg-sky-600'
                            : 'bg-slate-100 dark:bg-[#0F2747] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Full Load (100%)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Suggested Inverter & Lithium Battery Brands */}
                {calculation.totalRunningWatts > 0 ? (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#091E42] dark:text-sky-300">
                          Suggested Inverter Brands ({calculation.hybridCapacityLabel})
                        </h4>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Tap card to select · Direct Buy
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {calculation.suggestedInverters.map((inv) => {
                          const isChosen = effectiveInverter?.id === inv.id;
                          const inQuote = selectedEquipmentIds.includes(inv.id);
                          const justAdded = Boolean(addedToCartIds[inv.id]);
                          return (
                            <div
                              key={inv.id}
                              className={`card-surface-gradient card-interactive-lift p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                                isChosen
                                  ? 'border-emerald-700 dark:border-emerald-400 ring-2 ring-emerald-700/20 dark:ring-emerald-400/25'
                                  : 'border-slate-200 dark:border-sky-400/20 hover:border-[#0052CC] dark:hover:border-sky-400'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setPickedInverterId(inv.id)}
                                className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-md"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <BrandMarkLogo brand={inv.brand} compact />
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                    {isChosen ? (
                                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    ) : (
                                      <SmartEquipmentIcon kind="inverter" className="w-3.5 h-3.5" />
                                    )}
                                    {isChosen ? 'Preferred' : inQuote ? 'In Quote' : 'Match'}
                                  </span>
                                </div>
                                <div className="mt-2.5 flex items-center gap-2.5">
                                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 dark:border-sky-400/20 p-1 shrink-0 flex items-center justify-center">
                                    <ResilientImage
                                      src={inv.imageSrc}
                                      alt={inv.imageAlt}
                                      fallbackTitle={inv.modelName}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-display text-xs font-bold text-[#091E42] dark:text-white leading-snug line-clamp-2">
                                      {inv.modelName}
                                    </p>
                                    <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
                                      {inv.synsolarisePrice}
                                    </p>
                                  </div>
                                </div>
                              </button>

                              {(onAddToCart || onBuyNow) && (
                                <div className="pt-2 border-t border-slate-200/70 dark:border-sky-400/15 grid grid-cols-2 gap-1.5">
                                  {onAddToCart && (
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAddToCart(inv.id)}
                                      className="btn-solar-primary inline-flex items-center justify-center gap-1 px-2 min-h-[38px] rounded-full text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    >
                                      {justAdded ? (
                                        <>
                                          <Check className="w-3 h-3" aria-hidden="true" />
                                          <span>Added</span>
                                        </>
                                      ) : (
                                        <>
                                          <ShoppingCart className="w-3 h-3" aria-hidden="true" />
                                          <span>Add to Cart</span>
                                        </>
                                      )}
                                    </button>
                                  )}
                                  {onBuyNow && (
                                    <button
                                      type="button"
                                      onClick={() => onBuyNow(inv.id)}
                                      className="btn-solar-amber inline-flex items-center justify-center gap-1 px-2 min-h-[38px] rounded-full text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    >
                                      <Zap className="w-3 h-3" aria-hidden="true" />
                                      <span>Buy Now</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          Suggested LiFePO4 Lithium Battery Brands
                        </h4>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Tap card to select · Direct Buy
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {calculation.suggestedBatteries.map((bat) => {
                          const isChosen = effectiveBattery?.id === bat.id;
                          const justAdded = Boolean(addedToCartIds[bat.id]);
                          return (
                            <div
                              key={bat.id}
                              className={`card-surface-gradient card-interactive-lift p-3 rounded-xl border flex flex-col justify-between gap-2.5 ${
                                isChosen
                                  ? 'border-emerald-700 dark:border-emerald-400 ring-2 ring-emerald-700/20 dark:ring-emerald-400/25'
                                  : 'border-slate-200 dark:border-sky-400/20 hover:border-emerald-700 dark:hover:border-emerald-400'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setPickedBatteryId(bat.id)}
                                className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-md"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <BrandMarkLogo brand={bat.brand} compact />
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#091E42] dark:text-sky-300">
                                    {isChosen ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                    ) : (
                                      <SmartEquipmentIcon
                                        kind={bat.id.includes('hv') ? 'hv-battery' : 'battery'}
                                        className="w-3.5 h-3.5"
                                      />
                                    )}
                                    {isChosen ? 'Preferred' : 'LiFePO4'}
                                  </span>
                                </div>
                                <div className="mt-2.5 flex items-center gap-2.5">
                                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 dark:border-sky-400/20 p-1 shrink-0 flex items-center justify-center">
                                    <ResilientImage
                                      src={bat.imageSrc}
                                      alt={bat.imageAlt}
                                      fallbackTitle={bat.modelName}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-display text-xs font-bold text-[#091E42] dark:text-white leading-snug line-clamp-2">
                                      {bat.modelName}
                                    </p>
                                    <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
                                      {bat.synsolarisePrice}
                                    </p>
                                  </div>
                                </div>
                              </button>

                              {(onAddToCart || onBuyNow) && (
                                <div className="pt-2 border-t border-slate-200/70 dark:border-sky-400/15 grid grid-cols-2 gap-1.5">
                                  {onAddToCart && (
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAddToCart(bat.id)}
                                      className="btn-solar-primary inline-flex items-center justify-center gap-1 px-2 min-h-[38px] rounded-full text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    >
                                      {justAdded ? (
                                        <>
                                          <Check className="w-3 h-3" aria-hidden="true" />
                                          <span>Added</span>
                                        </>
                                      ) : (
                                        <>
                                          <ShoppingCart className="w-3 h-3" aria-hidden="true" />
                                          <span>Add to Cart</span>
                                        </>
                                      )}
                                    </button>
                                  )}
                                  {onBuyNow && (
                                    <button
                                      type="button"
                                      onClick={() => onBuyNow(bat.id)}
                                      className="btn-solar-amber inline-flex items-center justify-center gap-1 px-2 min-h-[38px] rounded-full text-[11px] font-bold cursor-pointer whitespace-nowrap"
                                    >
                                      <Zap className="w-3 h-3" aria-hidden="true" />
                                      <span>Buy Now</span>
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Capsule Action Buttons */}
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleApplyToQuote}
                        className="btn-cobalt-glow flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                      >
                        Apply Suggested Brands to Quote
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <a
                        href={whatsappCalculationHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp-premium inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-full text-xs sm:text-sm font-bold whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        WhatsApp Report
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl border border-dashed border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#08162B] text-center">
                    <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                      No home appliances selected yet
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Tap <span className="font-semibold">+</span> on fans, lights, ACs, fridge, or
                      pick a quick home preset above to view matching inverter and lithium battery
                      brands.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
