import { memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryCharging,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sun,
  Wrench,
  Zap,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { CompactTouchLine } from './PointDetailItem';
import { SectionHeadline } from './SectionHeadline';
import { useInViewport } from '../utils/rafScroll';

export type SolarFlowMode =
  | 'grid-connect'
  | 'hybrid-battery'
  | 'bypass-grid'
  | 'off-grid-battery';

interface ModeSpec {
  id: SolarFlowMode;
  label: string;
  headline: string;
  summary: string;
  gridConnected: boolean;
  bypassActive: boolean;
  inverterActive: boolean;
  batteryActive: 'charging' | 'discharging' | 'standby';
}

const SOLAR_FLOW_MODES: ModeSpec[] = [
  {
    id: 'grid-connect',
    label: 'Grid Connect (On-Grid)',
    headline: 'Solar Panels -> Inverter -> Home Load + Net-Meter Grid Export',
    summary:
      'Daytime DC solar power flows down red/black PV cables into the inverter, runs home AC appliances, and exports surplus units through the bi-directional green meter to WAPDA Grid.',
    gridConnected: true,
    bypassActive: false,
    inverterActive: true,
    batteryActive: 'standby',
  },
  {
    id: 'hybrid-battery',
    label: 'Hybrid + Battery',
    headline: 'Solar Powers Home Load & Charges 51.2V Lithium Battery Simultaneously',
    summary:
      'Solar DC current powers house appliances through the inverter while diverting clean charging current into the LiFePO4 battery bank, keeping grid synced as reserve.',
    gridConnected: true,
    bypassActive: false,
    inverterActive: true,
    batteryActive: 'charging',
  },
  {
    id: 'bypass-grid',
    label: 'Bypass Grid',
    headline: 'Manual / Automatic Grid Bypass Feeds House Load Directly',
    summary:
      'Changeover bypass switch routes AC supply straight from the utility grid to home breakers, bypassing the inverter safely for maintenance or peak heavy-motor bypass.',
    gridConnected: true,
    bypassActive: true,
    inverterActive: false,
    batteryActive: 'standby',
  },
  {
    id: 'off-grid-battery',
    label: 'Off-Grid + Battery',
    headline: 'Grid Blackout! Inverter Isolates Grid & Runs Load from Solar + Battery',
    summary:
      'When WAPDA utility power drops, the anti-islanding relay opens instantly. The inverter converts stored DC from the lithium battery plus PV sunlight into uninterrupted 230V AC load power.',
    gridConnected: false,
    bypassActive: false,
    inverterActive: true,
    batteryActive: 'discharging',
  },
];

interface InstallerStageSpec {
  step: string;
  title: string;
  role: string;
  task: string;
  focusZone: 'roof' | 'dc-box' | 'inverter' | 'battery' | 'load-grid';
}

const INSTALLER_STAGES: InstallerStageSpec[] = [
  {
    step: '01',
    title: 'Roof Structure & Panel Array',
    role: 'Rooftop Crew',
    task: 'Align anodized rails, mount N-Type panels facing South, and crimp waterproof MC4 PV connectors.',
    focusZone: 'roof',
  },
  {
    step: '02',
    title: 'DC Conduit, Isolator & SPD',
    role: 'DC Protection Tech',
    task: 'Pull UV-rated 4mm/6mm DC red (+) and black (−) wires through PVC/GI pipe into 1000V DC breaker & SPD.',
    focusZone: 'dc-box',
  },
  {
    step: '03',
    title: 'Inverter Mounting & Earthing',
    role: 'Lead Solar Engineer',
    task: 'Secure hybrid inverter on masonry wall, terminate PV strings, AC DB busbar, changeover bypass & copper earth.',
    focusZone: 'inverter',
  },
  {
    step: '04',
    title: 'LiFePO4 Battery & BMS Sync',
    role: 'Storage Specialist',
    task: 'Connect heavy 35mm battery DC cables with DC fuse plus CAN/RS485 BMS data line for smart SOC limits.',
    focusZone: 'battery',
  },
  {
    step: '05',
    title: 'Grid Sync, Load Test & Handover',
    role: 'Commissioning Team',
    task: 'Test net-metering export, bypass changeover, blackout switchover (<10ms), and verify room loads live.',
    focusZone: 'load-grid',
  },
];

interface PowerControlSlidersProps {
  solarInputKw: number;
  houseLoadKw: number;
  batterySoc: number;
  isDaytime: boolean;
  mode: SolarFlowMode;
  onCommitValues: (values: {
    solarInputKw: number;
    houseLoadKw: number;
    batterySoc: number;
  }) => void;
}

const PowerControlSliders = memo(function PowerControlSliders({
  solarInputKw,
  houseLoadKw,
  batterySoc,
  isDaytime,
  mode,
  onCommitValues,
}: PowerControlSlidersProps) {
  const [draft, setDraft] = useState({
    solar: solarInputKw,
    load: houseLoadKw,
    soc: batterySoc,
  });
  const latestDraftRef = useRef(draft);
  const rafIdRef = useRef<number | null>(null);
  const isInteractingRef = useRef(false);

  // Sync external updates (Reset button or interval SOC tick) when user isn't actively dragging
  useEffect(() => {
    if (isInteractingRef.current) return;
    setDraft((prev) => {
      if (
        prev.solar === solarInputKw &&
        prev.load === houseLoadKw &&
        prev.soc === batterySoc
      ) {
        return prev;
      }
      const synced = { solar: solarInputKw, load: houseLoadKw, soc: batterySoc };
      latestDraftRef.current = synced;
      return synced;
    });
  }, [solarInputKw, houseLoadKw, batterySoc]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const scheduleCommit = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const snap = latestDraftRef.current;
      startTransition(() => {
        onCommitValues({
          solarInputKw: snap.solar,
          houseLoadKw: snap.load,
          batterySoc: snap.soc,
        });
      });
    });
  }, [onCommitValues]);

  const handleSliderInput = useCallback(
    (key: 'solar' | 'load' | 'soc', rawValue: string) => {
      const value = Number(rawValue);
      const next = { ...latestDraftRef.current, [key]: value };
      latestDraftRef.current = next;
      setDraft(next);
      scheduleCommit();
    },
    [scheduleCommit]
  );

  const handlePointerStart = useCallback(() => {
    isInteractingRef.current = true;
  }, []);

  const handlePointerEnd = useCallback(() => {
    isInteractingRef.current = false;
    scheduleCommit();
  }, [scheduleCommit]);

  return (
    <div className="card-surface-gradient card-interactive-lift rounded-2xl border border-slate-200 dark:border-sky-400/25 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-sky-400/15">
        <h3 className="font-display text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2.5">
          <span className="icon-frame-amber w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>Live Power Controls</span>
        </h3>
        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
          Interactive Sim
        </span>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
          <label htmlFor="sim-solar-kw" className="text-[#0B1F3A] dark:text-slate-200">
            PV Solar Generation
          </label>
          <span className="font-mono text-amber-700 dark:text-amber-300 tabular-nums">
            {isDaytime ? `${draft.solar.toFixed(1)} kW` : '0.0 kW (Night)'}
          </span>
        </div>
        <input
          id="sim-solar-kw"
          type="range"
          min={0}
          max={12}
          step={0.2}
          disabled={!isDaytime}
          value={draft.solar}
          onPointerDown={handlePointerStart}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onBlur={handlePointerEnd}
          onChange={(e) => handleSliderInput('solar', e.target.value)}
          className="w-full accent-emerald-700 cursor-pointer disabled:opacity-45"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
          <label htmlFor="sim-load-kw" className="text-[#0B1F3A] dark:text-slate-200">
            Home Appliance Load
          </label>
          <span className="font-mono text-emerald-700 dark:text-emerald-300 tabular-nums">
            {draft.load.toFixed(1)} kW
          </span>
        </div>
        <input
          id="sim-load-kw"
          type="range"
          min={0.8}
          max={10}
          step={0.2}
          value={draft.load}
          onPointerDown={handlePointerStart}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onBlur={handlePointerEnd}
          onChange={(e) => handleSliderInput('load', e.target.value)}
          className="w-full accent-[#0B1F3A] dark:accent-sky-400 cursor-pointer"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
          <label htmlFor="sim-soc" className="text-[#0B1F3A] dark:text-slate-200">
            Battery Charge Level (SOC)
          </label>
          <span className="font-mono text-sky-700 dark:text-sky-300 tabular-nums">
            {draft.soc}%
          </span>
        </div>
        <input
          id="sim-soc"
          type="range"
          min={15}
          max={100}
          step={1}
          value={draft.soc}
          onPointerDown={handlePointerStart}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onBlur={handlePointerEnd}
          onChange={(e) => handleSliderInput('soc', e.target.value)}
          className="w-full accent-sky-600 cursor-pointer"
        />
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-sky-400/15 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
        {mode === 'off-grid-battery' ? (
          <>
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Anti-islanding relay open: zero back-feed to WAPDA lines during utility outage.
            </span>
          </>
        ) : (
          <>
            <BatteryCharging className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              DC SPD + AC changeover bypass ensure uninterrupted protection for sensitive appliances.
            </span>
          </>
        )}
      </div>
    </div>
  );
});

export function SolarWorkflowAnimationSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInViewport(sectionRef, '140px 0px 140px 0px');
  const [mode, setMode] = useState<SolarFlowMode>('hybrid-battery');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isDaytime, setIsDaytime] = useState<boolean>(true);
  const [showInstallers, setShowInstallers] = useState<boolean>(true);
  const [installerStepIdx, setInstallerStepIdx] = useState<number>(0);
  const [solarInputKw, setSolarInputKw] = useState<number>(6.4);
  const [houseLoadKw, setHouseLoadKw] = useState<number>(3.2);
  const [batterySoc, setBatterySoc] = useState<number>(74);
  const [isCinemaExpanded, setIsCinemaExpanded] = useState<boolean>(false);
  const [expandedStepIndices, setExpandedStepIndices] = useState<number[]>([0]);

  const isEffectivelyVisible = isInView || isCinemaExpanded;

  const toggleCommissioningStep = useCallback((idx: number) => {
    setInstallerStepIdx(idx);
    setExpandedStepIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  }, []);

  const handleCommitSliderValues = useCallback(
    (values: { solarInputKw: number; houseLoadKw: number; batterySoc: number }) => {
      setSolarInputKw(values.solarInputKw);
      setHouseLoadKw(values.houseLoadKw);
      setBatterySoc(values.batterySoc);
    },
    []
  );

  const activeModeSpec = useMemo(
    () => SOLAR_FLOW_MODES.find((m) => m.id === mode) ?? SOLAR_FLOW_MODES[0],
    [mode]
  );

  const activeInstallerStage = INSTALLER_STAGES[installerStepIdx];

  // Auto-cycle installer inspection stage & gentle battery SOC simulation only when visible & playing
  useEffect(() => {
    if (!isPlaying || !isEffectivelyVisible || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setInstallerStepIdx((prev) => (prev + 1) % INSTALLER_STAGES.length);
      setBatterySoc((prev) => {
        if (mode === 'off-grid-battery' || (!isDaytime && mode === 'hybrid-battery')) {
          return prev <= 25 ? 25 : prev - 2;
        }
        if (mode === 'hybrid-battery' && isDaytime && solarInputKw > houseLoadKw) {
          return prev >= 98 ? 98 : prev + 2;
        }
        return prev;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying, isEffectivelyVisible, prefersReducedMotion, mode, isDaytime, solarInputKw, houseLoadKw]);

  const effectiveSolarKw = useMemo(() => {
    if (!isDaytime || mode === 'bypass-grid') return 0;
    return solarInputKw;
  }, [isDaytime, mode, solarInputKw]);

  const telemetry = useMemo(() => {
    if (mode === 'bypass-grid') {
      return {
        pvKw: 0,
        loadKw: houseLoadKw,
        batteryFlowLabel: 'Standby (Isolated)',
        batteryKw: 0,
        gridFlowLabel: `Import ${houseLoadKw.toFixed(1)} kW (Bypass)`,
        gridKw: houseLoadKw,
        pvWireActive: false,
        batteryWireFlow: 'none' as const,
        gridWireFlow: 'import' as const,
        bypassWireActive: true,
        inverterToLoadActive: false,
      };
    }

    if (mode === 'off-grid-battery') {
      const netFromBattery = Math.max(0, houseLoadKw - effectiveSolarKw);
      const excessToBattery = Math.max(0, effectiveSolarKw - houseLoadKw);
      return {
        pvKw: effectiveSolarKw,
        loadKw: houseLoadKw,
        batteryFlowLabel:
          netFromBattery > 0
            ? `Discharging ${netFromBattery.toFixed(1)} kW`
            : excessToBattery > 0
            ? `Charging ${excessToBattery.toFixed(1)} kW`
            : 'Balanced Float',
        batteryKw: netFromBattery > 0 ? netFromBattery : excessToBattery,
        gridFlowLabel: 'Grid Offline (Isolated)',
        gridKw: 0,
        pvWireActive: effectiveSolarKw > 0,
        batteryWireFlow:
          netFromBattery > 0
            ? ('discharge' as const)
            : excessToBattery > 0
            ? ('charge' as const)
            : ('none' as const),
        gridWireFlow: 'none' as const,
        bypassWireActive: false,
        inverterToLoadActive: true,
      };
    }

    if (mode === 'hybrid-battery') {
      const surplus = effectiveSolarKw - houseLoadKw;
      if (surplus > 0.2) {
        const chargeKw = Math.min(surplus, 3.0);
        const exportKw = Math.max(0, surplus - chargeKw);
        return {
          pvKw: effectiveSolarKw,
          loadKw: houseLoadKw,
          batteryFlowLabel: `Charging +${chargeKw.toFixed(1)} kW`,
          batteryKw: chargeKw,
          gridFlowLabel:
            exportKw > 0.1
              ? `Export ${exportKw.toFixed(1)} kW`
              : 'Synced Reserve',
          gridKw: exportKw,
          pvWireActive: true,
          batteryWireFlow: 'charge' as const,
          gridWireFlow: exportKw > 0.1 ? ('export' as const) : ('none' as const),
          bypassWireActive: false,
          inverterToLoadActive: true,
        };
      }
      const deficit = houseLoadKw - effectiveSolarKw;
      const batAssist = isDaytime ? Math.min(deficit, 1.8) : Math.min(deficit, houseLoadKw);
      const gridAssist = Math.max(0, deficit - batAssist);
      return {
        pvKw: effectiveSolarKw,
        loadKw: houseLoadKw,
        batteryFlowLabel:
          batAssist > 0
            ? `Assisting −${batAssist.toFixed(1)} kW`
            : 'Charged Ready',
        batteryKw: batAssist,
        gridFlowLabel:
          gridAssist > 0.1 ? `Import ${gridAssist.toFixed(1)} kW` : 'Grid Ready',
        gridKw: gridAssist,
        pvWireActive: effectiveSolarKw > 0,
        batteryWireFlow: batAssist > 0 ? ('discharge' as const) : ('none' as const),
        gridWireFlow: gridAssist > 0.1 ? ('import' as const) : ('none' as const),
        bypassWireActive: false,
        inverterToLoadActive: true,
      };
    }

    // Grid Connect (On-Grid)
    const netGrid = effectiveSolarKw - houseLoadKw;
    return {
      pvKw: effectiveSolarKw,
      loadKw: houseLoadKw,
      batteryFlowLabel: 'Optional / Standby',
      batteryKw: 0,
      gridFlowLabel:
        netGrid >= 0
          ? `Net Export ${netGrid.toFixed(1)} kW`
          : `Grid Import ${Math.abs(netGrid).toFixed(1)} kW`,
      gridKw: Math.abs(netGrid),
      pvWireActive: effectiveSolarKw > 0,
      batteryWireFlow: 'none' as const,
      gridWireFlow:
        netGrid > 0.1 ? ('export' as const) : netGrid < -0.1 ? ('import' as const) : ('none' as const),
      bypassWireActive: false,
      inverterToLoadActive: true,
    };
  }, [mode, effectiveSolarKw, houseLoadKw, isDaytime]);

  const animateFlow = isPlaying && isEffectivelyVisible && !prefersReducedMotion;

  const handleReset = useCallback(() => {
    setMode('hybrid-battery');
    setIsDaytime(true);
    setSolarInputKw(6.4);
    setHouseLoadKw(3.2);
    setBatterySoc(74);
    setShowInstallers(true);
    setInstallerStepIdx(0);
    setIsPlaying(true);
  }, []);

  // Memoize heavy SVG static layers so interactive slider drags don't recreate static scene geometry
  const staticSceneBackdrop = useMemo(
    () => (
      <>
        <defs>
          <linearGradient id="cartoon-sky-day" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="65%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#ECFDF5" />
          </linearGradient>
          <linearGradient id="cartoon-sky-night" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#08162B" />
            <stop offset="65%" stopColor="#0F294A" />
            <stop offset="100%" stopColor="#0C2238" />
          </linearGradient>
          <linearGradient id="pv-panel-blue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0369A1" />
            <stop offset="50%" stopColor="#0C4A6E" />
            <stop offset="100%" stopColor="#082F49" />
          </linearGradient>
          <linearGradient id="ground-lawn" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#16A34A" />
            <stop offset="50%" stopColor="#15803D" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
          <linearGradient id="sun-glow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        <rect
          x="0"
          y="0"
          width="1120"
          height="555"
          fill={isDaytime ? 'url(#cartoon-sky-day)' : 'url(#cartoon-sky-night)'}
        />

        {isDaytime ? (
          <g opacity="0.88">
            <g fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2">
              <ellipse cx="445" cy="74" rx="46" ry="20" />
              <ellipse cx="478" cy="64" rx="30" ry="20" />
              <ellipse cx="418" cy="70" rx="26" ry="15" />
            </g>
            <g fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2">
              <ellipse cx="835" cy="96" rx="52" ry="20" />
              <ellipse cx="868" cy="84" rx="32" ry="20" />
            </g>
          </g>
        ) : (
          <g fill="#E0F2FE" opacity="0.8">
            <circle cx="380" cy="56" r="2.5" />
            <circle cx="520" cy="88" r="2" />
            <circle cx="670" cy="48" r="3" />
            <circle cx="810" cy="72" r="2.2" />
            <circle cx="940" cy="45" r="2.5" />
            <path d="M125 60 A28 28 0 1 0 158 96 A22 22 0 1 1 125 60Z" fill="#FEF08A" />
          </g>
        )}

        {isDaytime && (
          <g>
            <circle cx="104" cy="78" r="46" fill="#FDE047" opacity="0.28" />
            <circle
              cx="104"
              cy="78"
              r="33"
              fill="url(#sun-glow)"
              stroke="#D97706"
              strokeWidth="2.5"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="104"
                y1="30"
                x2="104"
                y2="18"
                stroke="#F59E0B"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${deg} 104 78)`}
              />
            ))}

            {mode !== 'bypass-grid' && (
              <g stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="8 8" opacity="0.78">
                <line x1="138" y1="98" x2="255" y2="168" />
                <line x1="150" y1="84" x2="345" y2="145" />
                <line x1="126" y1="112" x2="195" y2="190" />
                {animateFlow && (
                  <>
                    <circle r="4.5" fill="#FDE047" stroke="#D97706" strokeWidth="1.2">
                      <animateMotion dur="1.3s" repeatCount="indefinite" path="M138 98 L255 168" />
                    </circle>
                    <circle r="4.5" fill="#FDE047" stroke="#D97706" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" path="M150 84 L345 145" />
                    </circle>
                  </>
                )}
              </g>
            )}
          </g>
        )}

        <rect x="0" y="555" width="1120" height="95" fill="url(#ground-lawn)" />
        <rect x="0" y="555" width="1120" height="10" fill="#22C55E" />
        <rect x="46" y="572" width="1028" height="16" rx="4" fill="#334155" opacity="0.22" />

        <rect
          x="76"
          y="246"
          width="636"
          height="312"
          rx="6"
          fill={isDaytime ? '#F8FAFC' : '#E2E8F0'}
          stroke="#0F172A"
          strokeWidth="3.5"
        />
        <rect
          x="90"
          y="262"
          width="316"
          height="282"
          rx="4"
          fill="#F1F5F9"
          stroke="#64748B"
          strokeWidth="2"
        />
        <text
          x="104"
          y="283"
          fill="#0B1F3A"
          fontSize="12"
          fontWeight="800"
          fontFamily="Outfit, sans-serif"
        >
          INVERTER &amp; BATTERY ROOM
        </text>
      </>
    ),
    [isDaytime, mode, animateFlow]
  );

  const staticInstallersSvg = useMemo(
    () =>
      showInstallers ? (
        <>
          {/* INSTALLER 1: Rooftop PV Mounting & Animated Wrenching Technician */}
          <g transform="translate(495, 134)">
            {animateFlow && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values="495,134; 495,131; 495,134"
                dur="1.8s"
                repeatCount="indefinite"
              />
            )}
            <rect x="10" y="64" width="12" height="7" rx="2" fill="#0F172A" />
            <rect x="26" y="64" width="12" height="7" rx="2" fill="#0F172A" />
            <rect x="12" y="44" width="9" height="21" rx="2" fill="#1E3A8A" />
            <rect x="27" y="44" width="9" height="21" rx="2" fill="#1E3A8A" />
            <rect x="10" y="20" width="28" height="26" rx="5" fill="#059669" stroke="#0F172A" strokeWidth="2" />
            <line x1="16" y1="22" x2="16" y2="44" stroke="#FEF08A" strokeWidth="2.5" />
            <line x1="32" y1="22" x2="32" y2="44" stroke="#FEF08A" strokeWidth="2.5" />
            <g>
              <path d="M10 26 L-8 34 L-16 28" fill="none" stroke="#FDBA74" strokeWidth="6" strokeLinecap="round" />
              <path d="M-22 24 L-13 30" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
              {animateFlow && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 10 26; -14 10 26; 0 10 26"
                  dur="0.95s"
                  repeatCount="indefinite"
                />
              )}
            </g>
            <g>
              <path d="M38 26 L48 14 L52 6" fill="none" stroke="#FDBA74" strokeWidth="5.5" strokeLinecap="round" />
              {animateFlow && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="-10 38 26; 18 38 26; -10 38 26"
                  dur="1.1s"
                  repeatCount="indefinite"
                />
              )}
            </g>
            <circle cx="24" cy="11" r="10" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
            <path d="M12 10 Q24 -4 36 10 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
            <line x1="10" y1="10" x2="38" y2="10" stroke="#0F172A" strokeWidth="2.5" />
          </g>

          {/* INSTALLER 2: Inverter & Battery Commissioning Engineer */}
          <g transform="translate(105, 468)">
            <rect x="8" y="76" width="13" height="8" rx="2" fill="#0F172A" />
            <rect x="26" y="76" width="13" height="8" rx="2" fill="#0F172A" />
            <rect x="10" y="52" width="10" height="25" rx="2" fill="#0F172A" />
            <rect x="27" y="52" width="10" height="25" rx="2" fill="#0F172A" />
            <rect x="8" y="24" width="32" height="30" rx="5" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
            <rect x="12" y="26" width="24" height="24" rx="2" fill="#10B981" opacity="0.85" />
            <g>
              <path d="M40 30 L64 24 L82 14" fill="none" stroke="#FDBA74" strokeWidth="6" strokeLinecap="round" />
              <rect x="52" y="18" width="14" height="18" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.8" />
              {animateFlow && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0,0; 3,-2; 0,0"
                  dur="1.2s"
                  repeatCount="indefinite"
                />
              )}
            </g>
            <circle cx="24" cy="13" r="10.5" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
            <path d="M12 12 Q24 -3 36 12 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
            <line x1="10" y1="12" x2="38" y2="12" stroke="#0F172A" strokeWidth="2.5" />
          </g>

          {/* CLIENT WAVING HAND AT HOUSE SIDE PORCH */}
          <g transform="translate(658, 466)">
            <rect x="11" y="76" width="11" height="8" rx="2" fill="#0F172A" />
            <rect x="25" y="76" width="11" height="8" rx="2" fill="#0F172A" />
            <rect x="12" y="52" width="9" height="25" rx="2" fill="#334155" />
            <rect x="26" y="52" width="9" height="25" rx="2" fill="#334155" />
            <rect x="9" y="24" width="29" height="30" rx="5" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
            <g>
              <path d="M38 28 L49 16 L51 6" fill="none" stroke="#FDBA74" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="51" cy="5" r="3.5" fill="#FDBA74" />
              {animateFlow && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="-16 38 28; 20 38 28; -16 38 28"
                  dur="0.85s"
                  repeatCount="indefinite"
                />
              )}
            </g>
            <circle cx="23.5" cy="13" r="10" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
            <path d="M14 11 Q23.5 1 33 11 Z" fill="#1E293B" />
            <path d="M20 16 Q23.5 19 27 16" fill="none" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
          </g>

          {/* HANDOVER SCENE */}
          <g transform="translate(715, 456)">
            <g>
              {animateFlow && (
                <animate
                  attributeName="opacity"
                  values="1;0.32;1"
                  dur="1.25s"
                  repeatCount="indefinite"
                />
              )}
              <circle cx="22" cy="-6" r="3.2" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
              <circle cx="26" cy="-16" r="4.5" fill="#FFFFFF" stroke="#059669" strokeWidth="1.5" />
              <ellipse cx="32" cy="-38" rx="44" ry="18" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
              <ellipse cx="10" cy="-35" rx="18" ry="13" fill="#FFFFFF" />
              <ellipse cx="52" cy="-35" rx="18" ry="13" fill="#FFFFFF" />
              <ellipse cx="32" cy="-38" rx="44" ry="18" fill="none" stroke="#059669" strokeWidth="2" />
              <text
                x="32"
                y="-40"
                textAnchor="middle"
                fill="#047857"
                fontSize="8.8"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                100%
              </text>
              <text
                x="32"
                y="-30"
                textAnchor="middle"
                fill="#0B1F3A"
                fontSize="8.2"
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                Satisfaction
              </text>
            </g>

            <g transform="translate(0, 8)">
              <rect x="8" y="76" width="12" height="8" rx="2" fill="#0F172A" />
              <rect x="24" y="76" width="12" height="8" rx="2" fill="#0F172A" />
              <rect x="10" y="52" width="9.5" height="25" rx="2" fill="#1E3A8A" />
              <rect x="25" y="52" width="9.5" height="25" rx="2" fill="#1E3A8A" />
              <rect x="8" y="24" width="28" height="30" rx="5" fill="#059669" stroke="#0F172A" strokeWidth="2" />
              <line x1="14" y1="26" x2="14" y2="52" stroke="#FEF08A" strokeWidth="2.2" />
              <line x1="30" y1="26" x2="30" y2="52" stroke="#FEF08A" strokeWidth="2.2" />
              <circle cx="22" cy="13" r="10" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
              <path d="M10 12 Q22 -3 34 12 Z" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
              <line x1="8" y1="12" x2="36" y2="12" stroke="#0F172A" strokeWidth="2.5" />
            </g>

            <g transform="translate(56, 8)">
              <rect x="8" y="76" width="12" height="8" rx="2" fill="#0F172A" />
              <rect x="24" y="76" width="12" height="8" rx="2" fill="#0F172A" />
              <rect x="10" y="52" width="9.5" height="25" rx="2" fill="#0F172A" />
              <rect x="25" y="52" width="9.5" height="25" rx="2" fill="#0F172A" />
              <rect x="8" y="24" width="28" height="30" rx="5" fill="#0284C7" stroke="#0F172A" strokeWidth="2" />
              <g>
                <path d="M36 28 L46 18 L48 9" fill="none" stroke="#FDBA74" strokeWidth="5.2" strokeLinecap="round" />
                <circle cx="48" cy="8" r="3" fill="#FDBA74" />
                {animateFlow && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    values="-12 36 28; 16 36 28; -12 36 28"
                    dur="1.05s"
                    repeatCount="indefinite"
                  />
                )}
              </g>
              <circle cx="22" cy="13" r="10" fill="#FDBA74" stroke="#0F172A" strokeWidth="2" />
              <path d="M12 11 Q22 1 32 11 Z" fill="#0F172A" />
              <path d="M18 16 Q22 19 26 16" fill="none" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            <g>
              {animateFlow && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0,-2.5; 0,2.5; 0,-2.5"
                  dur="0.8s"
                  repeatCount="indefinite"
                />
              )}
              <path d="M34 38 L50 42" fill="none" stroke="#FDBA74" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M66 38 L50 42" fill="none" stroke="#FDBA74" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="50" cy="42" r="5" fill="#FDBA74" stroke="#0F172A" strokeWidth="1.8" />
            </g>
          </g>
        </>
      ) : null,
    [showInstallers, animateFlow]
  );

  return (
    <section
      ref={sectionRef}
      id="solar-animation"
      className={`relative bg-slate-50 dark:bg-[#071426] border-b border-slate-200 dark:border-sky-400/20 py-10 lg:py-14 transition-colors duration-200 ${
        !isEffectivelyVisible ? 'perf-paused' : ''
      } ${isCinemaExpanded ? 'fixed inset-0 z-50 overflow-y-auto py-6' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-sky-400/20 mb-6">
          <div className="max-w-2xl">
            <SectionHeadline kicker="Interactive Engineering Cartoon Simulator">
              How Solar Power, Inverter, Grid, Bypass &amp; Battery{' '}
              <span className="text-emerald-700 dark:text-emerald-400">Work Together</span>
            </SectionHeadline>
            <CompactTouchLine
              text="Watch DC wiring run from rooftop panels to the inverter, switch seamlessly between Grid Connect, Bypass Grid, and Off-Grid Battery modes, and follow SYNSOLARISE installers at each station."
              tone="emerald"
              className="mt-2.5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="btn-solar-primary inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause Flow
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Play Flow
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsDaytime((prev) => !prev)}
              className={`interactive-tile-lift inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-bold cursor-pointer whitespace-nowrap ${
                isDaytime
                  ? 'btn-solar-amber'
                  : 'btn-cobalt-glow'
              }`}
            >
              {isDaytime ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#061121]" aria-hidden="true" />
                  Daylight PV
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  Night Mode
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowInstallers((prev) => !prev)}
              className={`interactive-tile-lift inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap ${
                showInstallers
                  ? 'btn-cobalt-glow'
                  : 'btn-glass-premium text-slate-700 dark:text-slate-200'
              }`}
            >
              <Wrench
                className={`w-3.5 h-3.5 ${showInstallers ? 'text-amber-300' : 'text-emerald-600 dark:text-emerald-400'}`}
                aria-hidden="true"
              />
              {showInstallers ? 'Installers Shown' : 'Show Installers'}
            </button>

            <button
              type="button"
              onClick={() => setIsCinemaExpanded((prev) => !prev)}
              aria-label={isCinemaExpanded ? 'Exit full screen' : 'Expand screen'}
              className="btn-glass-premium interactive-tile-lift inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold text-[#0B1F3A] dark:text-sky-200 cursor-pointer whitespace-nowrap"
            >
              {isCinemaExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#0052CC] dark:text-sky-400" aria-hidden="true" />
                  Exit Wide View
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#0052CC] dark:text-sky-400" aria-hidden="true" />
                  Full Screen
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset simulation"
              className="btn-glass-premium interactive-tile-lift inline-flex items-center justify-center w-10 h-10 rounded-full text-emerald-700 dark:text-emerald-300 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs (4 Clear Operating Modes) */}
        <div
          role="tablist"
          aria-label="Solar inverter operating mode"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-6"
        >
          {SOLAR_FLOW_MODES.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setMode(m.id)}
                className={`interactive-tile-lift px-4 py-3 min-h-[48px] rounded-xl border text-left cursor-pointer ${
                  isActive
                    ? 'card-surface-dark-gradient text-white border-emerald-400 ring-1 ring-emerald-400/40 shadow-md'
                    : 'card-surface-gradient text-[#0B1F3A] dark:text-slate-200 border-slate-200 dark:border-sky-400/20 hover:border-emerald-700 dark:hover:border-sky-400'
                }`}
              >
                <p className="font-display text-xs sm:text-sm font-bold leading-tight">
                  {m.label}
                </p>
                <p
                  className={`font-mono text-[10px] mt-0.5 truncate ${
                    isActive ? 'text-emerald-300' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {m.id === 'grid-connect'
                    ? 'Net-Meter Export Sync'
                    : m.id === 'hybrid-battery'
                    ? 'Solar + LiFePO4 Charge'
                    : m.id === 'bypass-grid'
                    ? 'Direct Utility Bypass'
                    : 'Blackout Zero-Export'}
                </p>
              </button>
            );
          })}
        </div>

        {/* TWO-ZONE SANDBOX LAYOUT: 70% High-Res Cartoon Stage | 30% Controls & Installer Workflow */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT ZONE: HIGH-RESOLUTION ANIMATED CARTOON SYSTEM STAGE */}
          <div className="xl:col-span-8 rounded-2xl overflow-hidden border-2 border-[#0B1F3A]/20 dark:border-sky-400/30 bg-white dark:bg-[#08162B] shadow-md">
            {/* Live Telemetry Header Strip */}
            <div className="px-4 py-3 bg-[#0B1F3A] text-white grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-sky-400/20">
              <div>
                <span className="text-slate-300">Solar PV Array</span>
                <p className="font-mono font-bold text-amber-300 tabular-nums text-sm">
                  {telemetry.pvKw.toFixed(1)} kW DC
                </p>
              </div>
              <div>
                <span className="text-slate-300">Home AC Load</span>
                <p className="font-mono font-bold text-emerald-300 tabular-nums text-sm">
                  {telemetry.loadKw.toFixed(1)} kW Running
                </p>
              </div>
              <div>
                <span className="text-slate-300">Lithium Battery ({batterySoc}%)</span>
                <p className="font-mono font-bold text-sky-300 tabular-nums text-sm">
                  {telemetry.batteryFlowLabel}
                </p>
              </div>
              <div>
                <span className="text-slate-300">WAPDA Utility Grid</span>
                <p
                  className={`font-mono font-bold tabular-nums text-sm ${
                    mode === 'off-grid-battery' ? 'text-rose-300' : 'text-teal-300'
                  }`}
                >
                  {telemetry.gridFlowLabel}
                </p>
              </div>
            </div>

            {/* CARTOON VECTOR SCENE (1120 x 640 crisp viewBox) */}
            <div className="relative w-full aspect-[16/9.4] bg-gradient-to-b from-sky-100 to-emerald-50">
              <svg
                viewBox="0 0 1120 650"
                className="w-full h-full block select-none"
                role="img"
                aria-label={`Animated cartoon diagram showing ${activeModeSpec.headline}`}
              >
                {staticSceneBackdrop}

                {/* Living Load Room (Right Room: AC Unit, LED Lights, Ceiling Fan, Refrigerator, Smart TV) */}
                <rect
                  x="420"
                  y="262"
                  width="278"
                  height="282"
                  rx="4"
                  fill={telemetry.inverterToLoadActive || telemetry.bypassWireActive ? '#FEFCE8' : '#E2E8F0'}
                  stroke="#64748B"
                  strokeWidth="2"
                />
                <text
                  x="434"
                  y="283"
                  fill="#0B1F3A"
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="Outfit, sans-serif"
                >
                  HOME AC LOAD ({telemetry.loadKw.toFixed(1)} kW)
                </text>

                {/* Sloped Terracotta/Slate Roof + Mounting Stand */}
                <polygon
                  points="52,248 250,152 738,248"
                  fill="#1E293B"
                  stroke="#0F172A"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <polygon
                  points="76,248 252,166 710,248"
                  fill="#334155"
                />

                {/* ROOFTOP SOLAR PANELS ON ANODIZED TILT FRAME */}
                <g>
                  {/* Support legs */}
                  <line x1="158" y1="196" x2="158" y2="218" stroke="#94A3B8" strokeWidth="5" />
                  <line x1="258" y1="166" x2="258" y2="200" stroke="#94A3B8" strokeWidth="5" />
                  <line x1="364" y1="184" x2="364" y2="210" stroke="#94A3B8" strokeWidth="5" />

                  {/* Panel 1 */}
                  <polygon
                    points="135,194 242,148 258,176 151,222"
                    fill="url(#pv-panel-blue)"
                    stroke={activeInstallerStage.focusZone === 'roof' ? '#34D399' : '#CBD5E1'}
                    strokeWidth="3"
                  />
                  <line x1="162" y1="182" x2="178" y2="210" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="190" y1="170" x2="206" y2="198" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="218" y1="158" x2="234" y2="186" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="143" y1="208" x2="250" y2="162" stroke="#38BDF8" strokeWidth="1.4" />

                  {/* Panel 2 */}
                  <polygon
                    points="255,152 365,174 352,205 242,183"
                    fill="url(#pv-panel-blue)"
                    stroke={activeInstallerStage.focusZone === 'roof' ? '#34D399' : '#CBD5E1'}
                    strokeWidth="3"
                  />
                  <line x1="282" y1="157" x2="269" y2="188" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="310" y1="163" x2="297" y2="194" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="338" y1="168" x2="325" y2="200" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="248" y1="167" x2="358" y2="190" stroke="#38BDF8" strokeWidth="1.4" />

                  {/* Panel 3 */}
                  <polygon
                    points="372,175 478,197 466,227 360,205"
                    fill="url(#pv-panel-blue)"
                    stroke={activeInstallerStage.focusZone === 'roof' ? '#34D399' : '#CBD5E1'}
                    strokeWidth="3"
                  />
                  <line x1="400" y1="181" x2="388" y2="211" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="428" y1="187" x2="416" y2="217" stroke="#38BDF8" strokeWidth="1.4" />
                  <line x1="454" y1="192" x2="442" y2="222" stroke="#38BDF8" strokeWidth="1.4" />
                </g>

                {/* SOLAR PV WIRING: Roof Array -> DC Combiner Box -> Hybrid Inverter */}
                {/* Conduit sheath background */}
                <path
                  d="M236 218 L236 244 L145 244 L145 316"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Red (+) DC Wire */}
                <path
                  d="M233 218 L233 241 L142 241 L142 316"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Black (-) DC Wire */}
                <path
                  d="M239 218 L239 247 L148 247 L148 316"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* DC Combiner / Isolator & SPD Box */}
                <g>
                  <rect
                    x="114"
                    y="314"
                    width="66"
                    height="56"
                    rx="6"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <rect x="122" y="322" width="22" height="24" rx="2" fill="#DC2626" />
                  <rect x="150" y="322" width="22" height="24" rx="2" fill="#0284C7" />
                  <text
                    x="147"
                    y="362"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="9"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    DC SPD
                  </text>
                </g>

                {/* DC Wire continuing from DC SPD Box -> Inverter PV Input */}
                <path
                  d="M145 370 L145 398 L224 398 L224 366"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated PV Current Pulses along PV Wire */}
                {telemetry.pvWireActive && animateFlow && (
                  <>
                    <circle r="5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5">
                      <animateMotion
                        dur="1.5s"
                        repeatCount="indefinite"
                        path="M233 218 L233 241 L142 241 L142 398 L224 398 L224 366"
                      />
                    </circle>
                    <circle r="4.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1">
                      <animateMotion
                        dur="1.5s"
                        begin="0.75s"
                        repeatCount="indefinite"
                        path="M233 218 L233 241 L142 241 L142 398 L224 398 L224 366"
                      />
                    </circle>
                  </>
                )}

                {/* HYBRID SOLAR INVERTER UNIT */}
                <g>
                  <rect
                    x="205"
                    y="295"
                    width="96"
                    height="122"
                    rx="10"
                    fill="#FFFFFF"
                    stroke="#0B1F3A"
                    strokeWidth="3.2"
                  />
                  {/* Emerald/Navy Header Band on Inverter */}
                  <rect
                    x="205"
                    y="295"
                    width="96"
                    height="24"
                    rx="8"
                    fill={activeModeSpec.inverterActive ? '#047857' : '#64748B'}
                  />
                  <text
                    x="253"
                    y="311"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="Outfit, sans-serif"
                  >
                    INVERTER
                  </text>
                  {/* Glowing LCD Screen */}
                  <rect
                    x="222"
                    y="330"
                    width="62"
                    height="36"
                    rx="4"
                    fill={activeModeSpec.inverterActive ? '#064E3B' : '#334155'}
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                  <text
                    x="253"
                    y="347"
                    textAnchor="middle"
                    fill="#34D399"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {activeModeSpec.inverterActive ? `${telemetry.loadKw.toFixed(1)}kW` : 'BYPASS'}
                  </text>
                  <text
                    x="253"
                    y="360"
                    textAnchor="middle"
                    fill="#BAE6FD"
                    fontSize="8.5"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {mode === 'off-grid-battery' ? 'OFF-GRID' : '230V AC'}
                  </text>
                  {/* Inverter Cooling Fins & LEDs */}
                  <circle
                    cx="231"
                    cy="382"
                    r="4"
                    fill={telemetry.pvWireActive ? '#F59E0B' : '#94A3B8'}
                  />
                  <circle
                    cx="253"
                    cy="382"
                    r="4"
                    fill={activeModeSpec.inverterActive ? '#10B981' : '#94A3B8'}
                  />
                  <circle
                    cx="275"
                    cy="382"
                    r="4"
                    fill={mode === 'off-grid-battery' ? '#EF4444' : '#0EA5E9'}
                  />
                  <line x1="220" y1="398" x2="286" y2="398" stroke="#CBD5E1" strokeWidth="2.5" />
                  <line x1="220" y1="405" x2="286" y2="405" stroke="#CBD5E1" strokeWidth="2.5" />
                </g>

                {/* LITHIUM LiFePO4 BATTERY BANK (Bottom Utility Room) */}
                <g>
                  {/* Battery Cable to Inverter */}
                  <path
                    d="M242 417 L242 454"
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M262 417 L262 454"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Animated Battery Charge / Discharge Pulses */}
                  {telemetry.batteryWireFlow === 'charge' && animateFlow && (
                    <circle r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5">
                      <animateMotion dur="0.9s" repeatCount="indefinite" path="M242 417 L242 454" />
                    </circle>
                  )}
                  {telemetry.batteryWireFlow === 'discharge' && animateFlow && (
                    <circle r="5.5" fill="#38BDF8" stroke="#0B1F3A" strokeWidth="1.5">
                      <animateMotion dur="0.9s" repeatCount="indefinite" path="M242 454 L242 417" />
                    </circle>
                  )}

                  {/* Battery Cabinet */}
                  <rect
                    x="194"
                    y="454"
                    width="122"
                    height="78"
                    rx="8"
                    fill="#0F172A"
                    stroke="#0B1F3A"
                    strokeWidth="3"
                  />
                  <rect x="202" y="462" width="106" height="62" rx="5" fill="#1E293B" />
                  {/* Dynamic SOC Fill Bars */}
                  <rect
                    x="210"
                    y="474"
                    width="64"
                    height="20"
                    rx="3"
                    fill="#0F172A"
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="212"
                    y="476"
                    width={Math.max(6, (60 * batterySoc) / 100)}
                    height="16"
                    rx="2"
                    fill={
                      telemetry.batteryWireFlow === 'charge'
                        ? '#10B981'
                        : telemetry.batteryWireFlow === 'discharge'
                        ? '#38BDF8'
                        : '#22C55E'
                    }
                  />
                  <text
                    x="293"
                    y="489"
                    textAnchor="middle"
                    fill="#34D399"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {batterySoc}%
                  </text>
                  <text
                    x="255"
                    y="514"
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    LiFePO4 51.2V
                  </text>
                </g>

                {/* CHANGEOVER / BYPASS BREAKER BOX (Right Side of Utility Room) */}
                <g>
                  <rect
                    x="328"
                    y="324"
                    width="66"
                    height="82"
                    rx="6"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="335"
                    y="331"
                    width="52"
                    height="18"
                    rx="3"
                    fill={activeModeSpec.bypassActive ? '#0284C7' : '#0B1F3A'}
                  />
                  <text
                    x="361"
                    y="343"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {activeModeSpec.bypassActive ? 'BYPASS' : 'AC DB'}
                  </text>

                  {/* Selector Lever Inside Bypass Box */}
                  <rect x="346" y="357" width="30" height="24" rx="3" fill="#E2E8F0" />
                  <line
                    x1="361"
                    y1="376"
                    x2={activeModeSpec.bypassActive ? '372' : '350'}
                    y2="361"
                    stroke={activeModeSpec.bypassActive ? '#0284C7' : '#059669'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <text
                    x="361"
                    y="397"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="8"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {activeModeSpec.bypassActive ? 'GRID DIRECT' : 'INV FEED'}
                  </text>
                </g>

                {/* WIRING: Inverter -> AC DB / Bypass Box -> Living Room Appliances */}
                <path
                  d="M301 356 L328 356"
                  fill="none"
                  stroke={telemetry.inverterToLoadActive ? '#059669' : '#94A3B8'}
                  strokeWidth="4.5"
                />
                {/* AC Wire into Home Appliances */}
                <path
                  d="M394 356 L450 356 L450 315 L595 315"
                  fill="none"
                  stroke={
                    telemetry.bypassWireActive
                      ? '#0284C7'
                      : telemetry.inverterToLoadActive
                      ? '#10B981'
                      : '#94A3B8'
                  }
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M450 356 L450 450 L620 450"
                  fill="none"
                  stroke={
                    telemetry.bypassWireActive
                      ? '#0284C7'
                      : telemetry.inverterToLoadActive
                      ? '#10B981'
                      : '#94A3B8'
                  }
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated AC Load Flow Droplets */}
                {(telemetry.inverterToLoadActive || telemetry.bypassWireActive) && animateFlow && (
                  <>
                    <circle
                      r="5"
                      fill={telemetry.bypassWireActive ? '#38BDF8' : '#34D399'}
                      stroke="#0B1F3A"
                      strokeWidth="1.2"
                    >
                      <animateMotion
                        dur="1.4s"
                        repeatCount="indefinite"
                        path="M394 356 L450 356 L450 315 L595 315"
                      />
                    </circle>
                    <circle
                      r="5"
                      fill={telemetry.bypassWireActive ? '#38BDF8' : '#34D399'}
                      stroke="#0B1F3A"
                      strokeWidth="1.2"
                    >
                      <animateMotion
                        dur="1.7s"
                        repeatCount="indefinite"
                        path="M394 356 L450 356 L450 450 L620 450"
                      />
                    </circle>
                  </>
                )}

                {/* HOME APPLIANCES INSIDE CARTOON HOUSE (AC Unit, Bulb, Fan, Fridge, TV) */}
                {/* 1. Split AC Unit (Top Right Wall) */}
                <g>
                  <rect
                    x="570"
                    y="302"
                    width="96"
                    height="30"
                    rx="5"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="2.2"
                  />
                  <line x1="582" y1="323" x2="654" y2="323" stroke="#64748B" strokeWidth="2" />
                  <circle
                    cx="654"
                    cy="312"
                    r="3.2"
                    fill={telemetry.inverterToLoadActive || telemetry.bypassWireActive ? '#10B981' : '#94A3B8'}
                  />
                  {/* Cool AC breeze waves */}
                  {(telemetry.inverterToLoadActive || telemetry.bypassWireActive) && (
                    <g stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.8">
                      <path d="M590 338 Q585 348 594 356" fill="none" />
                      <path d="M616 338 Q611 348 620 356" fill="none" />
                      <path d="M642 338 Q637 348 646 356" fill="none" />
                    </g>
                  )}
                </g>

                {/* 2. Hanging Ceiling Bulb & Spinning Fan */}
                <g>
                  <line x1="504" y1="262" x2="504" y2="306" stroke="#0F172A" strokeWidth="2.2" />
                  {(telemetry.inverterToLoadActive || telemetry.bypassWireActive) && (
                    <circle cx="504" cy="322" r="24" fill="#FDE047" opacity="0.38" />
                  )}
                  <circle
                    cx="504"
                    cy="320"
                    r="12"
                    fill={
                      telemetry.inverterToLoadActive || telemetry.bypassWireActive
                        ? '#FACC15'
                        : '#CBD5E1'
                    }
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                </g>

                {/* 3. Refrigerator (Bottom Left of Living Room) */}
                <g>
                  <rect
                    x="456"
                    y="412"
                    width="64"
                    height="120"
                    rx="6"
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <line x1="456" y1="454" x2="520" y2="454" stroke="#0F172A" strokeWidth="2.2" />
                  <line x1="468" y1="426" x2="468" y2="444" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
                  <line x1="468" y1="468" x2="468" y2="496" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
                </g>

                {/* 4. Smart TV / Desktop Workstation (Bottom Right of Living Room) */}
                <g>
                  <rect
                    x="558"
                    y="404"
                    width="108"
                    height="68"
                    rx="5"
                    fill="#0F172A"
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="564"
                    y="410"
                    width="96"
                    height="56"
                    rx="3"
                    fill={
                      telemetry.inverterToLoadActive || telemetry.bypassWireActive
                        ? '#0EA5E9'
                        : '#334155'
                    }
                  />
                  <text
                    x="612"
                    y="442"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="Outfit, sans-serif"
                  >
                    {telemetry.inverterToLoadActive || telemetry.bypassWireActive ? 'POWER ON' : 'OFF'}
                  </text>
                  <rect x="602" y="472" width="20" height="12" fill="#334155" />
                  <rect x="582" y="484" width="60" height="6" rx="2" fill="#475569" />
                  <rect x="546" y="490" width="132" height="42" rx="4" fill="#CBD5E1" stroke="#0F172A" strokeWidth="2.2" />
                </g>

                {/* 5. EXTERNAL BI-DIRECTIONAL GREEN METER & WAPDA UTILITY GRID PYLON (Right Exterior) */}
                {/* Underground/Wall Grid Tie Line */}
                <path
                  d="M361 406 L361 524 L828 524 L828 416"
                  fill="none"
                  stroke={mode === 'off-grid-battery' ? '#94A3B8' : '#0284C7'}
                  strokeWidth="4.5"
                  strokeDasharray={mode === 'off-grid-battery' ? '8 6' : undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Dedicated Grid Bypass Feed Line when Bypass Active */}
                {activeModeSpec.bypassActive && (
                  <path
                    d="M361 406 L361 524 L828 524 L828 416"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="6"
                    opacity="0.45"
                  />
                )}

                {/* Animated Grid Export / Import Pulses */}
                {telemetry.gridWireFlow === 'export' && animateFlow && (
                  <circle r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5">
                    <animateMotion
                      dur="1.8s"
                      repeatCount="indefinite"
                      path="M361 406 L361 524 L828 524 L828 416"
                    />
                  </circle>
                )}
                {telemetry.gridWireFlow === 'import' && animateFlow && (
                  <circle r="5.5" fill="#38BDF8" stroke="#0B1F3A" strokeWidth="1.5">
                    <animateMotion
                      dur="1.6s"
                      repeatCount="indefinite"
                      path="M828 416 L828 524 L361 524 L361 406"
                    />
                  </circle>
                )}

                {/* Bi-Directional Net Meter Pedestal */}
                <g>
                  <rect x="802" y="346" width="54" height="72" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
                  <rect x="810" y="356" width="38" height="28" rx="3" fill="#064E3B" />
                  <text
                    x="829"
                    y="374"
                    textAnchor="middle"
                    fill="#34D399"
                    fontSize="9.5"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {mode === 'off-grid-battery'
                      ? 'ISOL'
                      : telemetry.gridWireFlow === 'export'
                      ? 'EXP>'
                      : '<IMP'}
                  </text>
                  <text
                    x="829"
                    y="404"
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontSize="8"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    METER
                  </text>
                  <rect x="822" y="418" width="14" height="137" fill="#64748B" />
                </g>

                {/* Grid Utility Transmission Tower / Pylon */}
                <g>
                  {/* Overhead Power Lines to Meter */}
                  <path
                    d="M990 198 Q910 265 829 346"
                    fill="none"
                    stroke={mode === 'off-grid-battery' ? '#64748B' : '#0284C7'}
                    strokeWidth="3"
                  />
                  {/* Steel Lattice Tower */}
                  <polygon
                    points="962,555 990,170 1018,555"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                  />
                  <line x1="944" y1="220" x2="1036" y2="220" stroke="#334155" strokeWidth="4.5" />
                  <line x1="934" y1="274" x2="1046" y2="274" stroke="#334155" strokeWidth="4.5" />
                  <line x1="974" y1="350" x2="1006" y2="350" stroke="#475569" strokeWidth="3" />
                  <line x1="968" y1="445" x2="1012" y2="445" stroke="#475569" strokeWidth="3" />
                  <line x1="974" y1="350" x2="1012" y2="445" stroke="#475569" strokeWidth="2.5" />
                  <line x1="1006" y1="350" x2="968" y2="445" stroke="#475569" strokeWidth="2.5" />

                  {/* Grid Active vs Outage Warning Beacon */}
                  <circle
                    cx="990"
                    cy="160"
                    r="11"
                    fill={mode === 'off-grid-battery' ? '#EF4444' : '#38BDF8'}
                    stroke="#0F172A"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="928"
                    y="124"
                    width="126"
                    height="24"
                    rx="5"
                    fill={mode === 'off-grid-battery' ? '#991B1B' : '#0B1F3A'}
                  />
                  <text
                    x="991"
                    y="140"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {mode === 'off-grid-battery' ? 'GRID BLACKOUT!' : 'WAPDA / GRID'}
                  </text>
                </g>

                {/* 6. CARTOON SYNSOLARISE SOLAR INSTALLERS & CLIENT HANDSHAKE SCENE */}
                {staticInstallersSvg}

                {/* Legend Bar Inside Bottom Grass */}
                <g transform="translate(46, 594)">
                  <rect x="0" y="0" width="1028" height="40" rx="8" fill="#0B1F3A" opacity="0.92" />
                  <circle cx="24" cy="20" r="5.5" fill="#DC2626" />
                  <text x="36" y="24" fill="#FFFFFF" fontSize="11" fontWeight="600">
                    DC PV Wiring (+)
                  </text>

                  <circle cx="176" cy="20" r="5.5" fill="#10B981" />
                  <text x="188" y="24" fill="#FFFFFF" fontSize="11" fontWeight="600">
                    Inverter AC / Solar Export
                  </text>

                  <circle cx="386" cy="20" r="5.5" fill="#38BDF8" />
                  <text x="398" y="24" fill="#FFFFFF" fontSize="11" fontWeight="600">
                    Grid Bypass / Battery Discharge
                  </text>

                  <circle cx="642" cy="20" r="5.5" fill="#FACC15" />
                  <text x="654" y="24" fill="#FFFFFF" fontSize="11" fontWeight="600">
                    Crew &amp; Client Handshake · 100% Satisfaction
                  </text>
                </g>
              </svg>
            </div>

            {/* Active Mode Summary Footer */}
            <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-[#0F2747] border-t border-slate-200 dark:border-sky-400/20">
              <CompactTouchLine
                labelPrefix={activeModeSpec.headline}
                text={activeModeSpec.summary}
                tone="emerald"
              />
            </div>
          </div>

          {/* RIGHT ZONE: INTERACTIVE SLIDERS + INSTALLER WORK STEPS */}
          <div className="xl:col-span-4 space-y-5">
            <PowerControlSliders
              solarInputKw={solarInputKw}
              houseLoadKw={houseLoadKw}
              batterySoc={batterySoc}
              isDaytime={isDaytime}
              mode={mode}
              onCommitValues={handleCommitSliderValues}
            />

            {/* Interactive 5-Step Installer Work Checklist (+ / - Expandable Tabs) */}
            <div className="card-surface-gradient card-interactive-lift rounded-2xl border border-slate-200 dark:border-sky-400/25 p-5">
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100 dark:border-sky-400/15">
                <h3 className="font-display text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2.5">
                  <span className="icon-frame-emerald w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0">
                    <Wrench className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>How Installers Build Everything</span>
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedStepIndices((prev) =>
                      prev.length === INSTALLER_STAGES.length
                        ? []
                        : INSTALLER_STAGES.map((_, i) => i)
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  {expandedStepIndices.length === INSTALLER_STAGES.length ? 'Collapse −' : 'Expand +'}
                </button>
              </div>

              <div className="space-y-2">
                {INSTALLER_STAGES.map((st, idx) => {
                  const isExpanded = expandedStepIndices.includes(idx);
                  const isFocused = idx === installerStepIdx;
                  return (
                    <div
                      key={st.step}
                      className={`rounded-xl border transition-colors ${
                        isFocused
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 dark:border-emerald-400'
                          : 'bg-slate-50 dark:bg-[#0F2747]/70 border-slate-200 dark:border-sky-400/15 hover:border-emerald-600'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleCommissioningStep(idx)}
                        className="w-full p-3 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-display text-xs sm:text-sm font-bold text-[#0B1F3A] dark:text-white block">
                            {st.step}. {st.title}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                            {st.role}
                          </span>
                        </div>
                        <span className="w-7 h-7 rounded-md border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#08162B] text-[#0B1F3A] dark:text-sky-300 inline-flex items-center justify-center shrink-0">
                          {isExpanded ? (
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1.5 border-t border-slate-200/70 dark:border-sky-400/15">
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {st.task}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
