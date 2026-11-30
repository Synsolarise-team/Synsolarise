export type SectorId = 'residential' | 'commercial' | 'industrial';

export type ServiceCategoryGroup =
  | 'All'
  | 'Sectors (Residential · Commercial · Industrial)'
  | 'Grid, Zero Export & Hybrid'
  | 'HV Storage, Bypass & Commissioning';

export interface SolarService {
  id: string;
  code: string;
  title: string;
  group: Exclude<ServiceCategoryGroup, 'All'>;
  summary: string;
  deliverables: string[];
}

export type AccessoryCategory =
  | 'All'
  | 'Circuit & Surge Protection'
  | 'Distribution & Metering'
  | 'Cabling, Earthing & Mounting'
  | 'Storage & Safety';

export interface AccessoryItem {
  id: string;
  name: string;
  category: Exclude<AccessoryCategory, 'All'>;
  ratingSpec: string;
  standard: string;
  summary: string;
  integrationRole: string;
  keySpecs: { label: string; value: string }[];
}

export interface BrandItem {
  name: string;
  domain:
    | 'Inverters & Power Electronics'
    | 'Inverters & Lithium Storage'
    | 'Power Banks, Inverters & Storage'
    | 'Hybrid Solar Inverters'
    | 'Lithium Energy Storage'
    | 'Photovoltaic Modules';
  technologyNote: string;
}

export type GalleryCategory =
  | 'All'
  | 'Residential Projects'
  | 'Commercial Projects'
  | 'Industrial Projects'
  | 'On-Grid Installations'
  | 'Hybrid Installations'
  | 'High Voltage Battery Projects'
  | 'Inverter Installations'
  | 'Solar Accessories & Electrical Work';

export interface ProjectMediaItem {
  label: string;
  type: 'image' | 'video';
  src: string;
  alt: string;
}

export interface ProjectCase {
  id: string;
  sector: SectorId;
  primaryCategory: Exclude<GalleryCategory, 'All'>;
  categories: Exclude<GalleryCategory, 'All'>[];
  provenance: 'Actual Synsolarise Site' | 'Illustrative Reference Sample';
  title: string;
  location: string;
  systemSizeKw: string;
  annualProductionKwh: string;
  commissioningHighlight: string;
  clientNeeds: string;
  solutionProvided: string;
  equipmentDeployed: string[];
  media: ProjectMediaItem[];
}

export const COMPANY_INFO = {
  name: 'SYNSOLARISE',
  tagline: 'From Solar Planning to Power Generation – We Handle Everything!',
  owner: 'Ayub Masih',
  designation: 'Owner & Solar Consultant',
  phoneDisplay: '03453273342',
  phoneHref: 'tel:+923453273342',
  whatsappHref: 'https://wa.me/923453273342',
  phoneDisplay2: '03082347023',
  phoneHref2: 'tel:+923082347023',
  whatsappHref2: 'https://wa.me/923082347023',
  email: 'synsolarise@gmail.com',
  emailHref: 'mailto:synsolarise@gmail.com',
  youtubeHref: 'https://youtube.com/@synsolarise?si=P-JhgzGIp9-DIuY2',
  youtubeHandle: '@synsolarise',
} as const;

export type EquipmentProductType = 'All' | 'Inverters' | 'Batteries' | 'Power Banks';

export type EquipmentCapacityBand =
  | 'All'
  | 'Portable (320Wh–1kWh)'
  | '1.5–4 kW'
  | '5–8 kW'
  | '10–15 kW'
  | '20–25 kW'
  | '2.5 kWh'
  | '5 kWh'
  | '10 kWh'
  | '15–20 kWh';

export type EquipmentBrandFilter =
  | 'All'
  | 'GoodWe'
  | 'Solis'
  | 'Sungrow'
  | 'Itel'
  | 'Inverex'
  | 'CoreTECH'
  | 'Pylontech'
  | 'Dyness'
  | 'Knox'
  | 'Zing'
  | 'Crown';

export interface InverterBatteryProduct {
  id: string;
  type: Exclude<EquipmentProductType, 'All'>;
  brand: Exclude<EquipmentBrandFilter, 'All'>;
  modelName: string;
  seriesCategory: string;
  capacityRating: string;
  capacityBand: Exclude<EquipmentCapacityBand, 'All'>;
  voltagePlatform: 'LV-48V' | 'HV' | 'Portable';
  unitPricePkr: number;
  synsolarisePrice: string;
  onlinePortalRate: string;
  priceNote: string;
  imageSrc: string;
  imageAlt: string;
  technicalSummary: string;
  highlights: string[];
}

export interface SolarSolutionPriceComparison {
  id: string;
  systemName: string;
  systemType: 'On-Grid' | 'Hybrid + Lithium' | 'Commercial 3-Phase';
  dailyUnits: string;
  idealFor: string;
  synsolariseTurnkeyPrice: string;
  onlineOrderPortalRange: string;
  includedScope: string;
}

export interface DemandSpotlightPackage {
  id: string;
  demandLabel: string;
  title: string;
  capacitySummary: string;
  configurationNote: string;
  specs: string[];
  accentTone: 'emerald' | 'blue';
}

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_solar_installation_1795465999636.jpg',
  solarPanelHero: '/assets/products/solar-panel-hero.jpg',
  distributionPanel: '/src/assets/images/protection_distribution_panel_1795466001824.jpg',
  commissioning: '/src/assets/images/industrial_solar_commissioning_1795466000859.jpg',
  mountingCabling: '/src/assets/images/solar_mounting_cabling_1795466001240.jpg',
} as const;

export const UPLOADED_MEDIA = {
  officialLogo: '/assets/aistudio/file_000000001bfc8208ac59d57a7c238c12_39a2fc53.png',
  promoVideo: '/assets/aistudio/Synsolarise_30sec_Promo-1_029e3d87.mp4',
  stepByStepPoster: '/assets/aistudio/file_0000000039c88208853170a95eda2baa_1bbfbadf.png',
  siteCompletedPoster: '/assets/aistudio/file_00000000401c82119b46b5f150f9d149_f08a2cb2.png',
  onsiteInverterTeam: '/assets/aistudio/IMG20261120142457_b34e2fc9.jpg',
  zingAllInOneBanner: '/assets/aistudio/file_000000005f6c8208b6b5320a372669f1_29bb7a93.png',
  solarStructureBlueprint: '/assets/aistudio/file_00000000b7048208b57316d8b99bcea7_5bcfd40c.png',
  itel50kwInverter: '/assets/aistudio/images__15__a5495b0d.jpeg',
  itelNationwideMap: '/assets/aistudio/Generated_Image_July_22__2026_-_2_18PM_7a91b4f8.png',
  dual20kwGoodweWall: '/assets/aistudio/Gemini_Generated_Image_nt9ncjnt9ncjnt9n_41cd4847.jpeg',
  itel3pHvStack: '/assets/aistudio/images__18__ab3b1f68.jpeg',
  itelEasyInstallPakistan: '/assets/aistudio/Generated_Image_July_27__2026_-_4_46PM_14993d62.png',
  itel16kwhIp20Wall: '/assets/aistudio/images__16__b9cb9b0c.jpeg',
  itel50kw51kwhTeam: '/assets/aistudio/Generated_Image_July_27__2026_-_4_52PM_aa1d9730.png',
  epcMastermindOverview: '/assets/aistudio/Generated_Image_July_27__2026_-_2_31PM_61783b13.png',
  goodweTripleBatteryShowcase: '/assets/aistudio/IMG_20261002_192726_0641_ec260b63.jpg',
  goodweTripleBatteryWide: '/assets/aistudio/IMG_20261002_192720_0290_a9f0c587.jpg',
  goodweDualActiveWall: '/assets/aistudio/IMG20261105204917_d042601a.jpg',
  zing10kwCompleteWall: '/assets/aistudio/IMG_20260930_144705_0535_fc8ee287.jpg',
  solisPylontechCompletedRoom: '/assets/aistudio/IMG20261102174012_470becc2.jpg',
  pylontech11ModuleRackCloseup: '/assets/aistudio/IMG20261102174006_cbccde2b.jpg',
  rooftopElevatedCanopyUnderside: '/assets/aistudio/IMG20261029173927_661c85ce.jpg',
  teamDualSolisCommissioning: '/assets/aistudio/IMG20261102173958_daa813cb.jpg',
  solisZingWiringInProgress: '/assets/aistudio/IMG_20261020_172244_0186_3218bb14.jpg',
  teamLeadRooftopInspection: '/assets/aistudio/IMG20261029173947_59cebef8.jpg',
  rooftopDualBaySteelArray: '/assets/aistudio/IMG20261029173933_d9a60594.jpg',
  rooftopConcreteFootingsStructure: '/assets/aistudio/IMG20261029173954_1e781bf2.jpg',
  goodweQuadStagingVeranda: '/assets/aistudio/IMG_20260930_124542_0472_982130eb.jpg',
  goodweTeamLevelingStaging: '/assets/aistudio/IMG_20260930_124518_0601_daccc88f.jpg',
  goodweUnboxingCartons: '/assets/aistudio/IMG_20260930_124524_0723_700c1283.jpg',
  goodweTwinPreinstall: '/assets/aistudio/IMG_20260930_124531_0416_56ed346f.jpg',
  goodweSingleInspection: '/assets/aistudio/IMG_20260930_124528_0866_c372835d.jpg',
  goodweTowerHandlesPrep: '/assets/aistudio/IMG_20260930_124537_0067_f382bb62.jpg',
} as const;

export const HERO_CAPABILITIES = [
  {
    value: 'Residential to Industrial',
    label: 'Home rooftops, plazas & large industrial plants',
  },
  {
    value: '9 Core Service Lines',
    label: 'On-grid, hybrid, zero export & HV battery systems',
  },
  {
    value: '18 Protection & Safety Items',
    label: 'AC/DC wiring, breakers, SPD, CT, earthing & fire safety',
  },
  {
    value: 'End-to-End Commissioning',
    label: 'Programming, parameter setup & final load testing',
  },
];

export const SERVICE_CATEGORY_GROUPS: ServiceCategoryGroup[] = [
  'All',
  'Sectors (Residential · Commercial · Industrial)',
  'Grid, Zero Export & Hybrid',
  'HV Storage, Bypass & Commissioning',
];

export const SOLAR_SERVICES: SolarService[] = [
  {
    id: 'residential-solar',
    code: 'A.',
    title: 'Residential Solar Solutions',
    group: 'Sectors (Residential · Commercial · Industrial)',
    summary:
      'Complete rooftop solar installations tailored to household consumption, backup reliability, and future load expansion.',
    deliverables: [
      'Home solar installations',
      'On-grid solar systems',
      'Hybrid solar systems',
      'Off-grid solar systems',
      'Battery backup solutions',
      'Solar system upgrades',
    ],
  },
  {
    id: 'commercial-solar',
    code: 'B.',
    title: 'Commercial Solar Solutions',
    group: 'Sectors (Residential · Commercial · Industrial)',
    summary:
      'Reliable daytime generation and storage architectures designed to cut operating utility expenses for commercial properties.',
    deliverables: [
      'Shops and offices',
      'Commercial buildings',
      'Shopping plazas',
      'Commercial hybrid systems',
      'Commercial energy storage',
    ],
  },
  {
    id: 'industrial-solar',
    code: 'C.',
    title: 'Industrial Solar Solutions',
    group: 'Sectors (Residential · Commercial · Industrial)',
    summary:
      'High-capacity industrial photovoltaic and storage plants engineered with complete electrical integration and safety compliance.',
    deliverables: [
      'Industrial solar installations',
      'Large-scale hybrid systems',
      'High-capacity inverter installations',
      'Industrial battery storage',
      'Complete electrical integration',
      'Industrial solar commissioning',
    ],
  },
  {
    id: 'on-grid-solar',
    code: 'D.',
    title: 'On-Grid Solar Systems',
    group: 'Grid, Zero Export & Hybrid',
    summary:
      'Utility-synchronized solar generation systems built for clean grid export, net metering readiness, and maximum energy yield.',
    deliverables: [
      'On-grid inverter installation',
      'Grid synchronization',
      'Net metering support',
      'Smart meter integration',
      'System configuration and testing',
    ],
  },
  {
    id: 'zero-export-solutions',
    code: 'E.',
    title: 'Zero Export Solutions',
    group: 'Grid, Zero Export & Hybrid',
    summary:
      'Precision export-limiting control loops that match solar output dynamically to site load without feeding power back to the grid.',
    deliverables: [
      'Zero export device installation',
      'Smart meter configuration',
      'CT sensor installation',
      'Export limitation configuration',
      'Zero export testing and commissioning',
    ],
  },
  {
    id: 'hybrid-solar-systems',
    code: 'F.',
    title: 'Hybrid Solar Systems',
    group: 'Grid, Zero Export & Hybrid',
    summary:
      'Integrated solar, utility grid, and battery backup systems engineered for uninterrupted power across load-shedding windows.',
    deliverables: [
      'Hybrid inverter installation',
      'Solar and battery integration',
      'Backup power configuration',
      'Single and multiple battery storage systems',
      'Complete hybrid system commissioning',
    ],
  },
  {
    id: 'high-voltage-battery',
    code: 'G.',
    title: 'High Voltage Battery Solutions',
    group: 'HV Storage, Bypass & Commissioning',
    summary:
      'Modular high-voltage lithium battery banks paired with BTU controllers and closed-loop BMS communication for commercial and industrial backup.',
    deliverables: [
      'High voltage inverter installation',
      'High voltage lithium battery installation',
      'Battery parallel configurations',
      'Single and multiple battery storage systems',
      'Battery control unit (BTU) integration',
      'BMS and battery communication integration',
      'Complete HV battery commissioning',
    ],
  },
  {
    id: 'changeover-bypass',
    code: 'H.',
    title: 'Automatic Changeover & Bypass Systems',
    group: 'HV Storage, Bypass & Commissioning',
    summary:
      'Dependable source-switching and inverter-bypass assemblies ensuring zero downtime during maintenance or grid transitions.',
    deliverables: [
      'Automatic changeover installation',
      'Manual changeover systems',
      'Automatic bypass systems',
      'Electrical source switching',
      'Backup power management',
    ],
  },
  {
    id: 'inverter-commissioning',
    code: 'I.',
    title: 'Solar Inverter Installation & Commissioning',
    group: 'HV Storage, Bypass & Commissioning',
    summary:
      'Technical mounting, firmware parameter tuning, fault diagnostics, and load performance verification for any solar inverter platform.',
    deliverables: [
      'Inverter installation',
      'Inverter programming',
      'Parameter configuration',
      'System commissioning',
      'Troubleshooting',
      'Performance testing',
    ],
  },
];

export const ACCESSORY_CATEGORIES: AccessoryCategory[] = [
  'All',
  'Circuit & Surge Protection',
  'Distribution & Metering',
  'Cabling, Earthing & Mounting',
  'Storage & Safety',
];

export const ACCESSORIES_CATALOG: AccessoryItem[] = [
  {
    id: 'ac-circuit-breakers',
    name: 'AC Circuit Breakers',
    category: 'Circuit & Surge Protection',
    ratingSpec: '16A – 630A · 230V / 400V AC',
    standard: 'IEC 60898 / IEC 60947-2',
    summary:
      'Dedicated single-phase and three-phase AC overcurrent breakers protecting inverter output lines and main AC feeder circuits.',
    integrationRole:
      'Isolates AC overloads and short circuits between the inverter output and facility distribution board.',
    keySpecs: [
      { label: 'Rated Voltage', value: '230V / 400V AC' },
      { label: 'Poles', value: '2P / 3P / 4P' },
      { label: 'Trip Curve', value: 'Type C / Adjustable' },
    ],
  },
  {
    id: 'dc-circuit-breakers',
    name: 'DC Circuit Breakers',
    category: 'Circuit & Surge Protection',
    ratingSpec: '16A – 250A · up to 1500V DC',
    standard: 'IEC 60947-2 DC',
    summary:
      'High-voltage DC circuit breakers engineered with arc-extinguishing chambers specifically for PV array strings and DC buses.',
    integrationRole:
      'Protects solar array strings and MPPT inverter inputs against reverse currents and DC short-circuit faults.',
    keySpecs: [
      { label: 'DC Voltage Rating', value: '500V / 1000V / 1500V DC' },
      { label: 'Breaking Capacity', value: '6 kA – 20 kA' },
      { label: 'Mounting', value: '35mm DIN-Rail' },
    ],
  },
  {
    id: 'mcb-and-mccb',
    name: 'MCB and MCCB',
    category: 'Circuit & Surge Protection',
    ratingSpec: '6A – 1600A · Coordinated Fault Clearing',
    standard: 'IEC 60947-2',
    summary:
      'Coordinated miniature circuit breakers (MCB) and molded case circuit breakers (MCCB) for branch circuits and high-fault industrial incomers.',
    integrationRole:
      'Provides selective overcurrent protection across residential sub-boards and commercial/industrial main switchgear.',
    keySpecs: [
      { label: 'Icu Breaking Rating', value: '10 kA – 70 kA' },
      { label: 'Trip Unit', value: 'Thermal-Magnetic / Electronic' },
      { label: 'Configuration', value: '2P / 3P / 4P' },
    ],
  },
  {
    id: 'dc-isolators',
    name: 'DC Isolators',
    category: 'Circuit & Surge Protection',
    ratingSpec: '32A – 63A · 1000V / 1500V DC',
    standard: 'IEC 60947-3 DC-PV2',
    summary:
      'Padlockable rotary load-break DC disconnect switches designed for rapid, safe shutdown of PV strings under full load.',
    integrationRole:
      'Mounted adjacent to array combiners and inverters for safe mechanical isolation during service or emergencies.',
    keySpecs: [
      { label: 'Enclosure Class', value: 'IP66 UV-Stabilized' },
      { label: 'Switching Duty', value: 'DC-PV2 Load Break' },
      { label: 'Arc Quench', value: '< 5 ms Rotary Break' },
    ],
  },
  {
    id: 'surge-protection-devices',
    name: 'Surge Protection Devices (SPD)',
    category: 'Circuit & Surge Protection',
    ratingSpec: 'Type 1+2 & Type 2 · 40kA Imax',
    standard: 'EN 50539-11 / IEC 61643',
    summary:
      'Pluggable MOV and spark-gap surge arresters with visual status flags for transient lightning and utility switching surges.',
    integrationRole:
      'Clamps high-voltage spikes on both rooftop DC lines and AC utility feeders before they damage sensitive inverter electronics.',
    keySpecs: [
      { label: 'Max Discharge', value: 'Imax 40 kA (8/20µs)' },
      { label: 'DC Variants', value: '600V / 1000V / 1500V DC' },
      { label: 'Maintenance', value: 'Hot-Swappable Cartridges' },
    ],
  },
  {
    id: 'ac-dc-distribution-boxes',
    name: 'AC/DC Distribution Boxes',
    category: 'Distribution & Metering',
    ratingSpec: '1-in-1-out up to 16-in-4-out',
    standard: 'IEC 61439-2 · IP65 / IP66',
    summary:
      'Pre-wired, weather-sealed ACDB and DCDB enclosures integrating circuit breakers, isolators, SPDs, busbars, and labeled terminal blocks.',
    integrationRole:
      'Centralizes array string combining and AC protection into a clean, serviceable distribution assembly.',
    keySpecs: [
      { label: 'Ingress Protection', value: 'IP65 / IP66 Rated' },
      { label: 'Busbar', value: 'Electrolytic Tinned Copper' },
      { label: 'Termination', value: 'Bootlace Ferrules & Cable Glands' },
    ],
  },
  {
    id: 'smart-meters',
    name: 'Smart Meters',
    category: 'Distribution & Metering',
    ratingSpec: '1-Phase & 3-Phase · RS485 Modbus',
    standard: 'IEC 62053-21 · Class 0.5S / 1',
    summary:
      'Bidirectional digital energy meters tracking solar generation, facility load, grid import, and export power in real time.',
    integrationRole:
      'Feeds real-time load telemetry to inverters for zero-export throttling, net metering verification, and energy audits.',
    keySpecs: [
      { label: 'Accuracy Class', value: 'Class 0.5S / 1.0' },
      { label: 'Interface', value: 'RS485 Modbus RTU' },
      { label: 'Display', value: 'Backlit Multi-Parameter LCD' },
    ],
  },
  {
    id: 'ct-sensors',
    name: 'CT Sensors',
    category: 'Distribution & Metering',
    ratingSpec: '50A – 2000A · Split-Core & Solid-Core',
    standard: 'IEC 61869-2',
    summary:
      'Precision current transformers sized for residential incomers up to heavy industrial busbars without cutting primary cables.',
    integrationRole:
      'Measures directional phase current at the grid connection point for smart meters and zero-export controllers.',
    keySpecs: [
      { label: 'Primary Range', value: '50A – 2000A AC' },
      { label: 'Form Factor', value: 'Hinged Split-Core / Ring' },
      { label: 'Aperture', value: '16mm – 120mm' },
    ],
  },
  {
    id: 'changeover-switches',
    name: 'Changeover Switches',
    category: 'Distribution & Metering',
    ratingSpec: '40A – 800A · Manual & Automatic',
    standard: 'IEC 60947-6-1',
    summary:
      '4-pole break-before-make manual and automatic transfer switches (ATS) with mechanical and electrical interlocks.',
    integrationRole:
      'Transfers essential facility loads cleanly between solar/inverter output, utility grid, and backup generators.',
    keySpecs: [
      { label: 'Configuration', value: '4-Pole I-O-II Interlocked' },
      { label: 'ATS Transfer', value: '< 1.2 s Motorized' },
      { label: 'Current Rating', value: '40A – 800A' },
    ],
  },
  {
    id: 'bypass-switches',
    name: 'Bypass Switches',
    category: 'Distribution & Metering',
    ratingSpec: '32A – 630A · Manual & Auto Bypass',
    standard: 'IEC 60947-3',
    summary:
      'Dedicated inverter bypass switches allowing facility power to run directly from the utility grid while an inverter is isolated for service.',
    integrationRole:
      'Ensures zero operational downtime during inverter maintenance, upgrades, or troubleshooting.',
    keySpecs: [
      { label: 'Operation', value: 'Inverter / Bypass Selector' },
      { label: 'Contacts', value: 'Silver-Alloy Break-Before-Make' },
      { label: 'Enclosure', value: 'Panel Mount / IP65 Box' },
    ],
  },
  {
    id: 'ac-and-dc-cables',
    name: 'AC and DC Cables',
    category: 'Cabling, Earthing & Mounting',
    ratingSpec: '4mm²–16mm² DC · XLPE AC Feeders',
    standard: 'EN 50618 / TÜV 2PfG 1169',
    summary:
      'Double-insulated, UV-resistant tinned copper DC solar cables paired with armored/XLPE AC power conductors.',
    integrationRole:
      'Delivers low-loss power transmission from rooftop arrays to inverters and main electrical panels for 25+ years.',
    keySpecs: [
      { label: 'DC Voltage Rating', value: '1500V DC Twin-Wall' },
      { label: 'Conductor', value: 'Class 5 Tinned Copper' },
      { label: 'Temp Range', value: '-40°C to +90°C (+120°C Max)' },
    ],
  },
  {
    id: 'solar-connectors',
    name: 'Solar Connectors',
    category: 'Cabling, Earthing & Mounting',
    ratingSpec: 'IP68 · 1500V DC · 30A–50A',
    standard: 'IEC 62852',
    summary:
      'Waterproof, UV-stabilized crimp-locked male/female PV connectors and Y-branch parallel adapters.',
    integrationRole:
      'Creates low-resistance, moisture-sealed string terminations that prevent hot-spots and connector arcing.',
    keySpecs: [
      { label: 'Ingress Protection', value: 'IP68 Mated' },
      { label: 'Contact Resistance', value: '≤ 0.5 mΩ' },
      { label: 'Cable Acceptance', value: '4mm² / 6mm² / 10mm²' },
    ],
  },
  {
    id: 'earthing-systems',
    name: 'Earthing Systems',
    category: 'Cabling, Earthing & Mounting',
    ratingSpec: '< 2Ω Earth Pit · Copper-Bonded',
    standard: 'IEC 62305 / IEEE 80',
    summary:
      'Copper-bonded ground rods, conductive backfill compound, test-link pits, and braided equipotential bonding straps.',
    integrationRole:
      'Grounds PV module frames, mounting structures, inverter chassis, and surge arresters for shock and fault safety.',
    keySpecs: [
      { label: 'Target Resistance', value: '< 1.5 Ω Dedicated Pit' },
      { label: 'Electrode Coating', value: '250µm Copper-Bonded' },
      { label: 'Bonding Bus', value: '25×3mm Copper / Braided Strap' },
    ],
  },
  {
    id: 'lightning-protection',
    name: 'Lightning Protection',
    category: 'Cabling, Earthing & Mounting',
    ratingSpec: 'Air Terminals & Down Conductors',
    standard: 'IEC 62305',
    summary:
      'Rooftop Franklin / ESE lightning air-termination masts, insulated standoffs, and dedicated low-impedance down conductors.',
    integrationRole:
      'Intercepts direct lightning strikes above the solar array envelope and routes discharge safely to dedicated ground pits.',
    keySpecs: [
      { label: 'Protection Zone', value: 'Rolling Sphere / ESE Radius' },
      { label: 'Mast Material', value: 'Copper / Stainless Steel' },
      { label: 'Discharge Path', value: 'Isolated Down Conductor' },
    ],
  },
  {
    id: 'solar-mounting-structures',
    name: 'Solar Mounting Structures',
    category: 'Cabling, Earthing & Mounting',
    ratingSpec: 'L2 / Elevated / Flush AL6005-T5',
    standard: 'AS/NZS 1170 / Eurocode 1',
    summary:
      'Anodized aluminum rails, galvanized L2 and elevated structures, non-penetrating standing-seam clamps, and SS304 fasteners.',
    integrationRole:
      'Anchors PV modules at optimal tilt angles across concrete, metal, and tiled roofs against high wind uplift.',
    keySpecs: [
      { label: 'Materials', value: 'AL6005-T5 & ≥80µm HDG Steel' },
      { label: 'Fasteners', value: 'A2-70 SS304 Stainless' },
      { label: 'Structure Types', value: 'L2 · Elevated · Flush · Ballasted' },
    ],
  },
  {
    id: 'battery-protection-accessories',
    name: 'Battery Protection Accessories',
    category: 'Storage & Safety',
    ratingSpec: '48V–800V DC · 125A–400A',
    standard: 'IEC 60269 / UL 1973 Ready',
    summary:
      'High-rupture NH-00 DC fuse disconnectors, battery MCCBs, copper inter-rack jumpers, and shielded CAN/RS485 BMS cables.',
    integrationRole:
      'Protects low-voltage and high-voltage lithium battery banks from dead-shorts while maintaining reliable BMS communication.',
    keySpecs: [
      { label: 'Breaker / Fuse', value: '125A – 400A High-Icu DC' },
      { label: 'BMS Harnesses', value: 'Shielded CAN / RS485 RJ45' },
      { label: 'Power Connectors', value: 'Quick-Lock HV Plugs' },
    ],
  },
  {
    id: 'electrical-safety-equipment',
    name: 'Electrical Safety Equipment',
    category: 'Storage & Safety',
    ratingSpec: '1000V Insulated · Lockout & Labels',
    standard: 'IEC 60900 / OSHA Compliant',
    summary:
      'Insulated commissioning tools, LOTO breaker lockouts, dual-supply solar warning signage, arc-rated gloves, and fire-retardant conduit.',
    integrationRole:
      'Equips electrical rooms and maintenance teams for safe solar isolation, testing, and ongoing service compliance.',
    keySpecs: [
      { label: 'Tool Insulation', value: '1000V VDE Certified' },
      { label: 'Signage', value: 'UV-Resistant Dual-Supply Labels' },
      { label: 'Isolation Safety', value: 'Padlockable LOTO Kits' },
    ],
  },
  {
    id: 'fire-safety-equipment',
    name: 'Fire Safety Equipment (Fire Ball & Extinguishers)',
    category: 'Storage & Safety',
    ratingSpec: 'Auto-Activation Fire Ball · Class A/B/C/E · Fire Breaker',
    standard: 'EN 3 / NFPA 10 & 855 Solar ESS Ready',
    summary:
      'Automatic thermal-triggered AFO Fire Balls, ABC clean-agent / CO2 electrical fire extinguishers, and rapid-trip fire breaker modules mounted inside battery & inverter rooms.',
    integrationRole:
      'Provides 24/7 passive automatic suppression above lithium battery stacks, AC/DC distribution boxes, and high-power hybrid inverters.',
    keySpecs: [
      { label: 'Suppression Units', value: '1.3 kg Auto Fire Ball + CO2 / ABC' },
      { label: 'Activation Speed', value: '3 – 5 Seconds on Thermal Flame' },
      { label: 'Coverage Radius', value: '3–4 m² per Inverter / BESS Zone' },
    ],
  },
];

export const EQUIPMENT_PRODUCT_TYPES: EquipmentProductType[] = [
  'All',
  'Inverters',
  'Batteries',
  'Power Banks',
];

export const EQUIPMENT_CAPACITY_BANDS: EquipmentCapacityBand[] = [
  'All',
  'Portable (320Wh–1kWh)',
  '1.5–4 kW',
  '5–8 kW',
  '10–15 kW',
  '20–25 kW',
  '2.5 kWh',
  '5 kWh',
  '10 kWh',
  '15–20 kWh',
];

export const EQUIPMENT_BRAND_FILTERS: EquipmentBrandFilter[] = [
  'All',
  'GoodWe',
  'Solis',
  'Sungrow',
  'Itel',
  'Inverex',
  'CoreTECH',
  'Pylontech',
  'Dyness',
  'Knox',
  'Zing',
  'Crown',
];

export const INVERTERS_BATTERIES_CATALOG: InverterBatteryProduct[] = [
  // === Portable Solar Power Banks & Generators ===
  {
    id: 'itel-power-go-320wh',
    type: 'Power Banks',
    brand: 'Itel',
    modelName: 'Itel Power Go 320Wh Portable Solar Power Bank (IESS-320T)',
    seriesCategory: 'Portable Power Bank · 100,000mAh LiFePO4',
    capacityRating: '320 Wh · 130W Output · USB-C PD + AC',
    capacityBand: 'Portable (320Wh–1kWh)',
    voltagePlatform: 'Portable',
    unitPricePkr: 25500,
    synsolarisePrice: 'PKR 25,500',
    onlinePortalRate: 'PKR 23,000 – 34,999',
    priceNote: 'Late-2026 Pakistan benchmark · Plug & play Wi-Fi/laptop/fan backup',
    imageSrc: '/assets/products/itel-power-go-320t.webp',
    imageAlt: 'Itel Power Go IESS-320T 320Wh 100,000mAh portable solar lithium power bank',
    technicalSummary: 'Grab-and-go 320Wh LiFePO4 power bank with 100W solar input & 65W USB-C PD',
    highlights: [
      '100,000mAh LiFePO4 cells power Wi-Fi routers (20+ hrs), laptops (65W PD) & fans',
      'Solar PV input (up to 100W) + dual USB-C & quad USB-A fast-charging ports',
      'Compact 3.2 kg carry-strap enclosure with 3,000+ cycle endurance',
    ],
  },
  {
    id: 'itel-power-tank-1000wh',
    type: 'Power Banks',
    brand: 'Itel',
    modelName: 'Itel Power Tank 500W / 1000Wh Solar Power Station (IESS-05K10N)',
    seriesCategory: 'Portable Solar Generator · 3-in-1 LiFePO4',
    capacityRating: '1,000 Wh (1 kWh) · 500W Pure Sine AC',
    capacityBand: 'Portable (320Wh–1kWh)',
    voltagePlatform: 'Portable',
    unitPricePkr: 72500,
    synsolarisePrice: 'PKR 72,500',
    onlinePortalRate: 'PKR 70,000 – 79,500',
    priceNote: 'Late-2026 IESS-05K10N Pakistan rate · 400W MPPT solar charger',
    imageSrc: '/assets/products/itel-power-tank-05k10n.webp',
    imageAlt: 'Itel Power Tank IESS-05K10N 500W 1000Wh LiFePO4 portable solar power station',
    technicalSummary: 'Heavy-duty 1 kWh portable solar station running fans, TV, workstation & lights',
    highlights: [
      'Built-in 400W MPPT solar controller connects directly to solar panels',
      '500W pure sine-wave AC backup (≤20ms UPS switch) + USB & PV ports',
      '6,000+ deep LiFePO4 cycles in a steel-handle enclosure with digital LCD',
    ],
  },

  // === 1.5 kW – 4 kW Entry Hybrid & All-in-One Inverters ===
  {
    id: 'itel-1-6kw-pro-hybrid',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel 1.6 kW Pro IP54 Hybrid Solar Inverter',
    seriesCategory: 'Compact Home / Room Solar Hybrid',
    capacityRating: '1.6 kW · 12V / 24V Battery Ready',
    capacityBand: '1.5–4 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 44500,
    synsolarisePrice: 'PKR 44,500',
    onlinePortalRate: 'PKR 44,500 – 54,000',
    priceNote: 'Late-2026 Itel 1.6 kW Pro starter inverter benchmark',
    imageSrc: '/assets/products/itel-3kw-pro.webp',
    imageAlt: 'Itel 1.6 kW Pro IP54 compact solar hybrid inverter',
    technicalSummary: 'Entry 1.6 kW IP54 MPPT hybrid inverter for lights, ceiling fans, fridge & LED TV',
    highlights: [
      'IP54 dust-resistant casing outlasts open-fan legacy UPS units',
      'Built-in high-efficiency MPPT controller supports 2–4 solar panels cleanly',
      'LCD monitoring with programmable utility vs solar charging priorities',
    ],
  },
  {
    id: 'itel-3kw-pro-hybrid',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel 3 kW Pro IP54 Hybrid Solar Inverter',
    seriesCategory: 'Single-Phase Home Hybrid · 24V / 48V',
    capacityRating: '3.0 kW · Dual Load / MPPT Ready · IP54',
    capacityBand: '1.5–4 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 73500,
    synsolarisePrice: 'PKR 73,500',
    onlinePortalRate: 'PKR 72,000 – 84,000',
    priceNote: 'Late-2026 Itel 3 kW Pro IP54 official market rate',
    imageSrc: '/assets/products/itel-3kw-pro.webp',
    imageAlt: 'Itel 3 kW Pro IP54 solar hybrid inverter',
    technicalSummary: 'Popular 3 kW single-phase home hybrid capable of running 1 inverter AC + home',
    highlights: [
      'Pairs smoothly with Itel 2.56 kWh or 5.12 kWh LiFePO4 battery banks',
      'Battery-less daytime operation mode lowers initial solar system cost',
      'Integrated dust/humidity IP54 shield for long Pakistani summer reliability',
    ],
  },
  {
    id: 'itel-4kw-pro-hybrid',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel 4 kW Pro IP54 Dual-Output Hybrid Inverter',
    seriesCategory: 'Single-Phase IP54 Hybrid · Dual AC Output · iTel Energy',
    capacityRating: '4.0 kW · 24V / 48V Li-Ion Ready · IP54',
    capacityBand: '1.5–4 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 115000,
    synsolarisePrice: 'PKR 115,000',
    onlinePortalRate: 'PKR 112,000 – 126,000',
    priceNote: 'Late-2026 Itel 4 kW Pro IP54 official market rate',
    imageSrc: '/assets/products/itel-4kw-pro.png',
    imageAlt: 'Itel 4 kW Pro IP54 dual-output solar hybrid inverter',
    technicalSummary: '4 kW IP54 dual-output Itel hybrid handling inverter AC + water pump + home backup',
    highlights: [
      'Dual AC output separates heavy AC from essential lights during load-shedding',
      'Smart Wi-Fi monitoring & direct LiFePO4 BMS cable communication',
      'High PV open-circuit voltage matches 6–8× 585W N-Type bifacial panels',
    ],
  },
  {
    id: 'itel-power-hub-aio-3-6kw',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel Power Hub 3.6 kW + 8 kWh LiFePO4 All-in-One (IESS-3K680N)',
    seriesCategory: 'Integrated All-in-One Solar ESS Tower',
    capacityRating: '3.6 kW Inverter + 8 kWh Built-in Battery',
    capacityBand: '1.5–4 kW',
    voltagePlatform: 'Portable',
    unitPricePkr: 359900,
    synsolarisePrice: 'PKR 359,900',
    onlinePortalRate: 'PKR 359,900 – 395,000',
    priceNote: 'Late-2026 All-in-One IESS-3K680N complete tower rate',
    imageSrc: '/assets/products/itel-power-hub-3k680n.webp',
    imageAlt: 'Itel IESS-3K680N 3.6 kW inverter and 8.04 kWh LiFePO4 all-in-one ESS tower',
    technicalSummary: 'Sleek floor-standing All-in-One 3.6 kW inverter + 8.04 kWh (25.6V 314Ah) lithium ESS',
    highlights: [
      'Combines 3.6 kW pure sine inverter (5.4 kVA surge) & 8.04 kWh LiFePO4 battery',
      'High-voltage up to 500V MPPT solar input & ≤16ms seamless UPS switchover',
      '6,000+ deep cycles with zero messy external battery cables in modern homes',
    ],
  },
  {
    id: 'coretech-progen-1-6kw',
    type: 'Inverters',
    brand: 'CoreTECH',
    modelName: 'CoreTECH ProGen 1.6 kW Hybrid Inverter',
    seriesCategory: 'Compact Residential Hybrid · 1.5–1.6 kW',
    capacityRating: '1.6 kW · 12V / 24V Battery Ready',
    capacityBand: '1.5–4 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 52000,
    synsolarisePrice: 'PKR 52,000',
    onlinePortalRate: 'PKR 56,000 – 64,000',
    priceNote: 'Late-2026 Pakistan benchmark · Compact home UPS replacement',
    imageSrc: '/assets/products/coretech-pv8000.jpg',
    imageAlt: 'CoreTECH ProGen 1.6 kW compact solar hybrid inverter',
    technicalSummary: 'Entry 1.5–1.6 kW solar hybrid for fans, LED lights, router & fridge',
    highlights: [
      'Built-in MPPT solar charge controller with fast grid-to-battery switch',
      'Battery-less daytime operation support for starter home solar',
      'Compact LCD status screen with configurable charging priorities',
    ],
  },
  {
    id: 'inverex-veyron-3-2kw',
    type: 'Inverters',
    brand: 'Inverex',
    modelName: 'Inverex Veyron II 3.2 kW IP54 MPPT Hybrid',
    seriesCategory: 'Single-Phase Compact IP54 Hybrid',
    capacityRating: '3.2 kW · 24V / 48V Li-Ion Ready · IP54',
    capacityBand: '1.5–4 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 88000,
    synsolarisePrice: 'PKR 88,000',
    onlinePortalRate: 'PKR 95,000 – 108,000',
    priceNote: 'Late-2026 Pakistan market rate · IP54 Dual AC load port',
    imageSrc: '/assets/products/inverex-veyron-3kw.jpg',
    imageAlt: 'Inverex Veyron II 3.2 kW IP54 official indoor hybrid solar inverter',
    technicalSummary: 'IP54 indoor compact hybrid running 1 inverter AC or small office load with Wi-Fi telemetry',
    highlights: [
      'Smart dual load output isolates fridge/fans during grid cuts',
      'High-voltage MPPT supports 4–6× 585W panels smoothly',
      'Pure sine-wave output with automated BMS communication',
    ],
  },

  // === Priority Tier-1 Series: GoodWe, Solis & Sungrow Hybrids ===
  {
    id: 'goodwe-6kw-es-hybrid',
    type: 'Inverters',
    brand: 'GoodWe',
    modelName: 'GoodWe ES Uniq 6 kW LV Hybrid Inverter (GW6000-ES-C10)',
    seriesCategory: 'Single-Phase LV Hybrid · IP66',
    capacityRating: '6 kW · 48V LV · IP66 Outdoor',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 210000,
    synsolarisePrice: 'PKR 210,000',
    onlinePortalRate: 'PKR 185,000 – 230,000',
    priceNote: 'Late-2026 GoodWe ES Uniq LV rate · Includes CT sensor & SEMS Wi-Fi',
    imageSrc: '/assets/products/goodwe-6kw-es.png',
    imageAlt: 'GoodWe ES Uniq 6 kW single-phase IP66 LV hybrid solar inverter wall unit',
    technicalSummary: 'Dual MPPT 48V low-voltage hybrid with IP66 seal & sub-10ms UPS switching',
    highlights: [
      'IP66 waterproof & dust-tight die-cast body built for rooftops & outdoor walls',
      'Closed-loop BMS sync with GoodWe Lynx Home A5, Pylontech, Dyness & Itel',
      'Built-in zero-export limiter & green net-metering compliance',
    ],
  },
  {
    id: 'solis-6kw-s6-hybrid',
    type: 'Inverters',
    brand: 'Solis',
    modelName: 'Solis S6 6 kW LV Hybrid Inverter (S6-EH1P6K-L-PLUS)',
    seriesCategory: 'Single-Phase 48V LV Hybrid · IP66',
    capacityRating: '6 kW · 48V LV · 9.6 kW Max PV · IP66',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 215000,
    synsolarisePrice: 'PKR 215,000',
    onlinePortalRate: 'PKR 195,000 – 255,000',
    priceNote: 'Verified Pakistan market rate · 5-Yr Warranty & SolisCloud Wi-Fi',
    imageSrc: '/assets/products/solis-6kw-s6.png',
    imageAlt: 'Solis S6-EH1P6K-L-PLUS 6 kW IP66 low-voltage hybrid solar inverter',
    technicalSummary: 'IP66 single-phase 48V LV hybrid with 125A charge/discharge & smart load port',
    highlights: [
      'IP66 ingress protection + Dual MPPT (16A/string) supporting 9.6 kW PV oversizing',
      '125A max 48V battery charge/discharge with Pylontech, Dyness & Itel BMS',
      'Dedicated Smart Load & Generator port with <10ms UPS transfer',
    ],
  },
  {
    id: 'nitrox-6kw-5g-hybrid',
    type: 'Inverters',
    brand: 'Inverex',
    modelName: 'Inverex Nitrox 6 kW 5G Hybrid (IP65)',
    seriesCategory: 'Single-Phase Dual-Output Hybrid',
    capacityRating: '6 kW · 48V Dual MPPT · IP65',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 215000,
    synsolarisePrice: 'PKR 215,000',
    onlinePortalRate: 'PKR 228,000 – 255,000',
    priceNote: 'Late-2026 benchmark · Includes Wi-Fi stick & CT sensor',
    imageSrc: '/assets/products/nitrox-6kw.jpg',
    imageAlt: 'Inverex Nitrox 6 kW 5G IP65 touchscreen hybrid solar inverter',
    technicalSummary: 'IP65 touchscreen hybrid with dual heavy & essential load outputs',
    highlights: [
      'Color touchscreen LCD with 6-slot time-of-use battery scheduling',
      'Smart heavy-load & essential-load separation during outages',
      'Full BMS integration with Inverex PowerWall, Dyness & Pylontech',
    ],
  },
  {
    id: 'coretech-nexgen-6kw',
    type: 'Inverters',
    brand: 'CoreTECH',
    modelName: 'CoreTECH NexGen 6 kW Hybrid Inverter',
    seriesCategory: 'Single-Phase IP65 Hybrid',
    capacityRating: '6 kW · 48V Dual MPPT',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 168000,
    synsolarisePrice: 'PKR 168,000',
    onlinePortalRate: 'PKR 178,000 – 198,000',
    priceNote: 'Late-2026 Pakistan benchmark · Value residential hybrid',
    imageSrc: '/assets/products/coretech-6kw.jpg',
    imageAlt: 'CoreTECH NexGen 6 kW dual MPPT hybrid solar inverter',
    technicalSummary: 'Pakistan-tuned 6 kW NexGen hybrid supporting 51.2V LiFePO4 banks',
    highlights: [
      'Dual MPPT input & smart AC output port for 1–2 inverter ACs',
      'Native BMS pairing with CoreTECH CT5120 Pro 5.12 kWh lithium',
      'Zero-export CT support & bidirectional net-metering ready',
    ],
  },
  {
    id: 'itel-6kw-sparta-hybrid',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel 6 kW Pro / 6.6 kW Sparta IP66 Hybrid',
    seriesCategory: 'Residential Hybrid · IP66 Sparta',
    capacityRating: '6 kW – 6.6 kW · Dual Output',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 195000,
    synsolarisePrice: 'PKR 195,000',
    onlinePortalRate: 'PKR 205,000 – 232,000',
    priceNote: 'Late-2026 Sparta IP66 & 6 kW Pro dual-output series',
    imageSrc: '/assets/products/itel-6kw-sparta.png',
    imageAlt: 'Itel IP66 6.6 kW Sparta hybrid solar inverter unit',
    technicalSummary: 'IP66 Sparta & 6 kW Pro dual-output residential hybrid series',
    highlights: [
      'Dual PV MPPT & dual AC output for smart heavy-load shedding',
      'Seamless BMS pairing with Itel 5 kWh / 10 kWh LiFePO4 batteries',
      'Proven field reliability installed by Synsolarise teams on L2 homes',
    ],
  },
  {
    id: 'knox-6kw-krypton-hybrid',
    type: 'Inverters',
    brand: 'Knox',
    modelName: 'Knox Krypton 6.5 kW Hybrid Inverter',
    seriesCategory: 'Single-Phase Hybrid · Dual Output',
    capacityRating: '6.5 kW · 48V Lithium Ready',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 189000,
    synsolarisePrice: 'PKR 189,000',
    onlinePortalRate: 'PKR 198,000 – 225,000',
    priceNote: 'Late-2026 Krypton / Dual-MPPT series benchmark',
    imageSrc: '/assets/products/knox-6kw.png',
    imageAlt: 'Knox Krypton 6.5 kW hybrid solar inverter with digital display',
    technicalSummary: 'Popular dual-output residential hybrid with net-metering & BMS control',
    highlights: [
      'Dual MPPT trackers for split-roof east/west panel arrays',
      'Integrated BMS handshake with Knox LIO 5.12 kWh & tubular banks',
      'Wi-Fi cloud monitoring & smart grid/generator switching',
    ],
  },
  {
    id: 'zing-6kw-hybrid',
    type: 'Inverters',
    brand: 'Zing',
    modelName: 'Zing 6 kW IP54 Hybrid Solar Inverter',
    seriesCategory: 'Single-Phase IP54 Dual-Output Hybrid',
    capacityRating: '6 kW · 48V LiFePO4 Ready · IP54',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 178000,
    synsolarisePrice: 'PKR 178,000',
    onlinePortalRate: 'PKR 188,000 – 215,000',
    priceNote: 'Late-2026 benchmark · IP54 Dual AC output & Wi-Fi',
    imageSrc: '/assets/products/zing-6kw.png',
    imageAlt: 'Zing 6 kW IP54 single-phase dual-output hybrid solar inverter',
    technicalSummary: 'Value-engineered 6 kW IP54 single-phase hybrid with smart heavy-load port',
    highlights: [
      'Smart dual AC load ports separate ACs from essential home backup',
      'Direct BMS sync with Pylontech, Dyness & Itel 5.12–10.24 kWh LiFePO4 banks',
      'Wide MPPT voltage range optimized for 585W–620W N-Type panels',
    ],
  },
  {
    id: 'crown-6kw-york-hybrid',
    type: 'Inverters',
    brand: 'Crown',
    modelName: 'Crown Micro 6 kW York / Elego Hybrid',
    seriesCategory: 'Single-Phase Hybrid',
    capacityRating: '6 kW · 48V Dual Output',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 185000,
    synsolarisePrice: 'PKR 185,000',
    onlinePortalRate: 'PKR 195,000 – 222,000',
    priceNote: 'Late-2026 Crown Micro York / Elego benchmark',
    imageSrc: '/assets/products/crown-6kw.jpg',
    imageAlt: 'Crown Micro 6 kW York hybrid solar inverter unit',
    technicalSummary: 'Reliable 6 kW dual-output Crown Micro hybrid for Pakistani homes',
    highlights: [
      'Dual output load management keeps backup active during grid cuts',
      'High-voltage PV MPPT range simplifies rooftop string wiring',
      'Compatible with Crown & Pylontech 51.2V LiFePO4 storage',
    ],
  },
  {
    id: 'coretech-nexgen-8kw',
    type: 'Inverters',
    brand: 'CoreTECH',
    modelName: 'CoreTECH NexGen 8 kW Hybrid Inverter',
    seriesCategory: 'High-Power Residential Hybrid',
    capacityRating: '8 kW · 48V Dual MPPT',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 248000,
    synsolarisePrice: 'PKR 248,000',
    onlinePortalRate: 'PKR 262,000 – 290,000',
    priceNote: 'Late-2026 Pakistan benchmark · Runs 2× Inverter ACs',
    imageSrc: '/assets/products/coretech-8kw.jpg',
    imageAlt: 'CoreTECH NexGen 8 kW hybrid solar inverter',
    technicalSummary: 'Heavy-duty 8 kW single-phase hybrid for 2–3 AC family homes',
    highlights: [
      'Supports up to 10.4 kW PV array with 190A lithium charging rate',
      'Dual AC output port + IP65 dust-tight outdoor/indoor housing',
      'Seamless parallel battery bank support (5–16 kWh LiFePO4)',
    ],
  },
  {
    id: 'goodwe-8kw-es-lv-hybrid',
    type: 'Inverters',
    brand: 'GoodWe',
    modelName: 'GoodWe ES Uniq 8 kW LV Hybrid Inverter (GW8000-ES-C10)',
    seriesCategory: 'Single-Phase 48V LV Hybrid · IP66',
    capacityRating: '8 kW · 48V LV · 2–3 Inverter ACs',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 308000,
    synsolarisePrice: 'PKR 308,000',
    onlinePortalRate: 'PKR 290,000 – 335,000',
    priceNote: 'Late-2026 GoodWe ES Uniq 8 kW LV Pakistan market rate',
    imageSrc: '/assets/products/goodwe-6kw-es.png',
    imageAlt: 'GoodWe ES Uniq 8 kW single-phase LV hybrid solar inverter',
    technicalSummary: 'High-current 8 kW 48V low-voltage hybrid running multi-AC residential loads',
    highlights: [
      '48V low-voltage lithium & tubular support with high charge/discharge rate',
      'Dual MPPT oversizing & <10ms seamless backup switchover',
      'Native SEMS Wi-Fi monitoring & CT clamp zero-export compliance',
    ],
  },
  {
    id: 'solis-8kw-s6-hybrid',
    type: 'Inverters',
    brand: 'Solis',
    modelName: 'Solis S6 8 kW LV Hybrid Inverter (S6-EH1P8K-L-PLUS)',
    seriesCategory: 'Single-Phase 48V LV Hybrid · IP66',
    capacityRating: '8 kW · 48V LV · 16 kW Max PV',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 325000,
    synsolarisePrice: 'PKR 325,000',
    onlinePortalRate: 'PKR 290,000 – 360,000',
    priceNote: 'Verified Pakistan 8 kW LV market rate · 5-Yr Warranty',
    imageSrc: '/assets/products/solis-10kw-s6.png',
    imageAlt: 'Solis S6-EH1P8K-L-PLUS 8 kW single-phase LV hybrid inverter',
    technicalSummary: 'High-PV 8 kW S6-L-PLUS LV hybrid handling 16 kW solar arrays & 190A battery',
    highlights: [
      'Supports up to 16 kW PV array (32A/MPPT) for N-Type 585W–620W panels',
      '190A max 48V/51.2V LiFePO4 charging + smart generator & load port',
      'IP66 outdoor weather protection with SolisCloud monitoring',
    ],
  },
  {
    id: 'itel-8kw-hybrid',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel 8 kW Hybrid Solar Inverter',
    seriesCategory: 'High-Capacity Single-Phase Hybrid',
    capacityRating: '8 kW · 48V Li-Ion Ready',
    capacityBand: '5–8 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 305000,
    synsolarisePrice: 'PKR 305,000',
    onlinePortalRate: 'PKR 320,000 – 358,000',
    priceNote: 'Late-2026 market rate · Runs 2+ ACs & essential loads',
    imageSrc: '/assets/products/itel-8kw-hybrid.png',
    imageAlt: 'Itel 8 kW residential hybrid solar inverter with digital ring display',
    technicalSummary: 'Net-metering & zero-export ready 8 kW residential hybrid platform',
    highlights: [
      'Powers multiple residential inverter ACs alongside household backup',
      'Built-in Wi-Fi telemetry & programmable charge/discharge priorities',
      'Pairs directly with Itel 10 kWh or 16 kWh 51.2V lithium banks',
    ],
  },

  // === 10 kW – 15 kW Residential & Commercial Inverters ===
  {
    id: 'sungrow-sh10rt-10kw',
    type: 'Inverters',
    brand: 'Sungrow',
    modelName: 'Sungrow SH10RT 10 kW 3-Phase Hybrid Inverter',
    seriesCategory: 'Tier-1 Three-Phase Hybrid ESS',
    capacityRating: '10 kW · 400V 3-Phase Hybrid',
    capacityBand: '10–15 kW',
    voltagePlatform: 'HV',
    unitPricePkr: 435000,
    synsolarisePrice: 'PKR 435,000',
    onlinePortalRate: 'PKR 450,000 – 495,000',
    priceNote: 'Late-2026 SH10RT 3-Phase Hybrid ESS benchmark',
    imageSrc: '/assets/products/sungrow-10kw.png',
    imageAlt: 'Sungrow SH10RT 10 kW three-phase hybrid solar inverter',
    technicalSummary: 'Global Tier-1 10 kW 3-phase hybrid inverter with sub-20ms backup switching',
    highlights: [
      'Wide MPPT range with 10 kW full backup power & rapid transfer',
      'Built-in Type II DC & AC surge arresters with IP65 protection',
      'iSolarCloud live tracking & HV battery bank integration',
    ],
  },
  {
    id: 'goodwe-10kw-es-lv-hybrid',
    type: 'Inverters',
    brand: 'GoodWe',
    modelName: 'GoodWe ES Uniq 10 kW LV Hybrid Inverter (GW10K-ES-C10)',
    seriesCategory: 'Single-Phase 48V LV Hybrid · IP66',
    capacityRating: '10 kW · 48V LV Battery Bank',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 375000,
    synsolarisePrice: 'PKR 375,000',
    onlinePortalRate: 'PKR 350,000 – 420,000',
    priceNote: 'Late-2026 ES Uniq 10 kW LV-48V market benchmark',
    imageSrc: '/assets/products/goodwe-10kw-es-et.png',
    imageAlt: 'GoodWe ES Uniq 10 kW low-voltage hybrid solar inverter unit',
    technicalSummary: 'Strictly 48V LV single-phase 10 kW GoodWe hybrid for multi-AC homes',
    highlights: [
      '48V low-voltage architecture pairs cleanly with standard 51.2V LiFePO4 racks',
      'High PV oversizing support for heavy daytime residential & office loads',
      'UPS-grade sub-10ms backup transfer with SEMS Wi-Fi monitoring',
    ],
  },
  {
    id: 'solis-10kw-s6-lv-hybrid',
    type: 'Inverters',
    brand: 'Solis',
    modelName: 'Solis S6 10 kW LV Hybrid Inverter (S6-EH1P10K-L-PLUS)',
    seriesCategory: 'Single-Phase 48V LV Hybrid · IP66',
    capacityRating: '10 kW · 48V LV · 210A Charge',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 375000,
    synsolarisePrice: 'PKR 375,000',
    onlinePortalRate: 'PKR 350,000 – 420,000',
    priceNote: 'Verified Pakistan 10 kW LV market rate · SolisCloud Wi-Fi',
    imageSrc: '/assets/products/solis-10kw-s6.png',
    imageAlt: 'Solis S6-EH1P10K-L-PLUS 10 kW low-voltage hybrid solar inverter',
    technicalSummary: 'Heavy-duty 10 kW 48V LV hybrid built for 3–4 inverter ACs & pumps',
    highlights: [
      '210A max 48V charge/discharge current with Pylontech, Dyness & Itel BMS',
      'Parallel stackable up to 6 units with smart load & generator control',
      'IP66 sealed body, dual MPPT & sub-10ms UPS backup transfer',
    ],
  },
  {
    id: 'nitrox-10kw-5g-hybrid',
    type: 'Inverters',
    brand: 'Inverex',
    modelName: 'Inverex Nitrox 10 kW 5G / 12 kW 3P Hybrid',
    seriesCategory: 'Heavy-Duty Hybrid · IP65',
    capacityRating: '10 kW – 12 kW · 210A Charge',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 375000,
    synsolarisePrice: 'PKR 375,000',
    onlinePortalRate: 'PKR 395,000 – 445,000',
    priceNote: 'Late-2026 1-Phase 10 kW & 3-Phase 12 kW IP65 units',
    imageSrc: '/assets/products/nitrox-10kw.png',
    imageAlt: 'Inverex Nitrox 10 kW IP65 heavy-duty hybrid solar inverter',
    technicalSummary: 'Pakistan best-seller 10 kW 1P & 12 kW 3P IP65 parallel-ready hybrid',
    highlights: [
      'Supports up to 15.6 kW PV array with dual high-current MPPTs',
      'Up to 16 units parallel capability for scalable commercial backup',
      'Supports 48V/51.2V lithium racks from Inverex, Dyness, Pylontech & Itel',
    ],
  },
  {
    id: 'nitrox-15kw-3p-hybrid',
    type: 'Inverters',
    brand: 'Inverex',
    modelName: 'Inverex Nitrox 15 kW 3-Phase 5G Hybrid (IP65)',
    seriesCategory: 'Three-Phase 48V LV Heavy Hybrid · IP65',
    capacityRating: '15 kW · 400V 3-Phase · 48V LiFePO4',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 545000,
    synsolarisePrice: 'PKR 545,000',
    onlinePortalRate: 'PKR 560,000 – 625,000',
    priceNote: 'Late-2026 Nitrox 15KW-3PH-5G IP65 benchmark · Dual BMS',
    imageSrc: '/assets/products/nitrox-15kw.png',
    imageAlt: 'Inverex Nitrox 15KW-3PH-5G three-phase IP65 hybrid solar inverter',
    technicalSummary: 'Heavy-duty 15 kW three-phase Nitrox 5G hybrid built for multi-AC villas & commercial backups',
    highlights: [
      'Balanced & unbalanced 3-phase 400V backup with 48V/51.2V lithium banks',
      'Supports up to 19.5 kW solar PV array with built-in Wi-Fi telemetry',
      'Parallel expansion & smart load shedding for large residential & office sites',
    ],
  },
  {
    id: 'knox-10kw-hybrid',
    type: 'Inverters',
    brand: 'Knox',
    modelName: 'Knox 10 kW Dual-MPPT Hybrid Inverter',
    seriesCategory: 'Large Villa & Office Hybrid',
    capacityRating: '10 kW · 48V LiFePO4 Ready',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 355000,
    synsolarisePrice: 'PKR 355,000',
    onlinePortalRate: 'PKR 375,000 – 415,000',
    priceNote: 'Late-2026 heavy-duty 10 kW hybrid benchmark',
    imageSrc: '/assets/products/knox-10kw.png',
    imageAlt: 'Knox 10 kW dual-MPPT hybrid solar inverter',
    technicalSummary: 'High-surge 10 kW hybrid built for multi-AC homes & commercial clinics',
    highlights: [
      'Handles inductive motor pumps and multiple inverter ACs cleanly',
      'Zero-export CT clamp support and bidirectional green-meter mode',
      'Direct BMS compatibility with Knox, Pylontech & CoreTECH 5–16 kWh banks',
    ],
  },
  {
    id: 'zing-10kw-hybrid',
    type: 'Inverters',
    brand: 'Zing',
    modelName: 'Zing 10 kW IP66 Heavy-Duty Hybrid Inverter (SP66 / TP66)',
    seriesCategory: 'High-Power Residential & 3P IP66 Hybrid',
    capacityRating: '10 kW · Dual MPPT · 48V Bank · IP66',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 335000,
    synsolarisePrice: 'PKR 335,000',
    onlinePortalRate: 'PKR 355,000 – 395,000',
    priceNote: 'Late-2026 IP66 full-house AC backup benchmark',
    imageSrc: '/assets/products/zing-10kw.png',
    imageAlt: 'Zing IP66 heavy-duty hybrid solar inverter unit',
    technicalSummary: '10 kW IP66 sealed hybrid platform proven across SYNSOLARISE multi-AC home installations',
    highlights: [
      'IP66 sealed body with high PV input capacity supporting up to 13 kW+ panels',
      'Programmable AC/solar priority & zero-export CT limiter option',
      'Supports Pylontech, GoodWe & Zing/Itel 10.24–16 kWh 51.2V LiFePO4 parallel banks',
    ],
  },
  {
    id: 'crown-10kw-hybrid',
    type: 'Inverters',
    brand: 'Crown',
    modelName: 'Crown Micro 10 kW Hybrid Inverter',
    seriesCategory: 'Full-House Hybrid · 1P / 3P',
    capacityRating: '10 kW · Dual MPPT · Net-Meter Ready',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 348000,
    synsolarisePrice: 'PKR 348,000',
    onlinePortalRate: 'PKR 368,000 – 410,000',
    priceNote: 'Late-2026 Crown 10 kW unit · BMS & Wi-Fi ready',
    imageSrc: '/assets/products/crown-10kw.png',
    imageAlt: 'Crown Micro 10 kW hybrid solar inverter',
    technicalSummary: '10 kW high-efficiency Crown Micro 48V hybrid solar inverter',
    highlights: [
      'High PV charging capacity paired with programmable TOU timers',
      'Smart CT sensor export limitation & bidirectional net-meter mode',
      'Clean wall-mount chassis with external MCCB & SPD integration',
    ],
  },
  {
    id: 'itel-12kw-ip66-3p-hybrid',
    type: 'Inverters',
    brand: 'Itel',
    modelName: 'Itel 12 kW IP54 Hybrid Inverter (IPV-12K48U)',
    seriesCategory: 'Full-Home & Villa 48V IP54 Hybrid',
    capacityRating: '12 kW · 48V LiFePO4 · 16 kW PV · IP54',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 278000,
    synsolarisePrice: 'PKR 278,000',
    onlinePortalRate: 'PKR 270,000 – 340,000',
    priceNote: 'Late-2026 Itel 12 kW IP54 base rate (48V LV platform)',
    imageSrc: '/assets/products/itel-12kw-48v.webp',
    imageAlt: 'Itel 12 kW 48V IP54 hybrid solar inverter unit',
    technicalSummary: 'High-power 12 kW IP54 Itel hybrid supporting 16 kW PV & 250A battery discharge',
    highlights: [
      '24 kW surge capacity with dual MPPT & 250A 48V LiFePO4 discharge',
      'Pairs natively with Itel 10.24 kWh or 16.07 kWh 51.2V LiFePO4 banks',
      'Smart load management, generator sync & Wi-Fi/CAN/RS485 monitoring',
    ],
  },
  {
    id: 'solis-12kw-s6-lv-hybrid',
    type: 'Inverters',
    brand: 'Solis',
    modelName: 'Solis S6 12 kW 3-Phase LV Hybrid (S6-EH3P12K02-NV-YD-L)',
    seriesCategory: 'Three-Phase 48V LV Hybrid · IP66',
    capacityRating: '12 kW · 400V 3P · 48V LV Battery',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 485000,
    synsolarisePrice: 'PKR 485,000',
    onlinePortalRate: 'PKR 460,000 – 540,000',
    priceNote: 'Verified Pakistan 12 kW 3-Phase LV Hybrid market rate',
    imageSrc: '/assets/products/solis-12kw-lv.webp',
    imageAlt: 'Solis S6-EH3P12K02-NV-YD-L 12 kW three-phase low-voltage hybrid inverter',
    technicalSummary: 'Three-phase 12 kW IP66 hybrid operating cleanly on 48V/51.2V lithium banks',
    highlights: [
      'Supports 40–60V LV LiFePO4 batteries with unbalanced 3-phase backup output',
      'Dual MPPT with 160%+ PV oversizing & 97.6% peak efficiency',
      'UPS-grade <10ms switchover, touchscreen LCD & generator integration',
    ],
  },
  {
    id: 'solis-15kw-s6-lv-hybrid',
    type: 'Inverters',
    brand: 'Solis',
    modelName: 'Solis S6 15 kW 3-Phase LV Hybrid (S6-EH3P15K02-NV-YD-L)',
    seriesCategory: 'Three-Phase 48V LV Commercial Hybrid · IP66',
    capacityRating: '15 kW · 400V 3P · 290A 48V LV · IP66',
    capacityBand: '10–15 kW',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 595000,
    synsolarisePrice: 'PKR 595,000',
    onlinePortalRate: 'PKR 560,000 – 650,000',
    priceNote: 'Verified Pakistan 15 kW 3-Phase LV Hybrid rate (IP66 · 5-yr warranty)',
    imageSrc: '/assets/products/solis-15kw-3p.png',
    imageAlt: 'Solis S6-EH3P15K02-NV-YD-L 15 kW three-phase IP66 low-voltage hybrid inverter',
    technicalSummary: 'Flagship 15 kW 3-phase 48V LV hybrid handling 24 kW PV & 290A battery',
    highlights: [
      'Massive 290A 48V charge/discharge current with 200% 10s surge overload',
      'Up to 24 kW PV array input & parallel expansion for up to 6 units',
      'IP66 outdoor weather protection with generator & smart load control',
    ],
  },

  // === 20 kW Commercial Hybrid ESS (Solis & Sungrow) ===
  {
    id: 'solis-20kw-s6-3p-hybrid',
    type: 'Inverters',
    brand: 'Solis',
    modelName: 'Solis S6 20 kW 3-Phase HV Hybrid (S6-EH3P20K-H)',
    seriesCategory: 'Commercial Three-Phase HV Hybrid ESS · IP66',
    capacityRating: '20 kW · 400V 3P · 32 kW Max PV · IP66',
    capacityBand: '20–25 kW',
    voltagePlatform: 'HV',
    unitPricePkr: 645000,
    synsolarisePrice: 'PKR 645,000',
    onlinePortalRate: 'PKR 625,000 – 695,000',
    priceNote: 'Updated Solis S6 20 kW 3-Phase IP66 Commercial Hybrid',
    imageSrc: '/assets/products/solis-15kw-3p.png',
    imageAlt: 'Solis S6 20 kW three-phase IP66 commercial hybrid solar inverter',
    technicalSummary: 'Heavy-duty 20 kW 3-phase Solis IP66 hybrid for commercial villas, hospitals & HV BESS',
    highlights: [
      'IP66 waterproof/dustproof rating with 4 independent MPPT inputs (32 kWp PV)',
      '100A HV battery charge/discharge supporting Pylontech Force & Sungrow HV stacks',
      'Seamless <10ms UPS switchover with unbalanced 3-phase load output',
    ],
  },
  {
    id: 'sungrow-sh15t-20kw-3p',
    type: 'Inverters',
    brand: 'Sungrow',
    modelName: 'Sungrow SH15T / SH20T 20 kW 3-Phase Hybrid ESS (IP65)',
    seriesCategory: 'Tier-1 Three-Phase Commercial Hybrid ESS',
    capacityRating: '15–20 kW · 400V 3P · Whole-Home Backup · IP65',
    capacityBand: '20–25 kW',
    voltagePlatform: 'HV',
    unitPricePkr: 665000,
    synsolarisePrice: 'PKR 665,000',
    onlinePortalRate: 'PKR 680,000 – 750,000',
    priceNote: 'Tier-1 Sungrow 3-Phase SH-T series · AFCI & Type II SPD built-in',
    imageSrc: '/assets/products/sungrow-rt.png',
    imageAlt: 'Sungrow SH20T 20 kW three-phase commercial hybrid solar inverter',
    technicalSummary: 'High-power Sungrow three-phase hybrid with active AFCI arc safety & whole-building backup',
    highlights: [
      '63A bypass capability powers entire commercial floors during outages cleanly',
      'IP65 corrosion-resistant die-cast housing with iSolarCloud real-time telemetry',
      'Direct high-voltage BMS handshake with Sungrow SBR & Pylontech HV towers',
    ],
  },

  // === Lithium Energy Storage Systems (5 kWh – 20 kWh) ===
  {
    id: 'pylontech-lv-us3000c-up5000',
    type: 'Batteries',
    brand: 'Pylontech',
    modelName: 'Pylontech UP5000 5 kWh (48V 100Ah Modular)',
    seriesCategory: 'Tier-1 48V Modular Rack LiFePO4',
    capacityRating: '4.8–5.12 kWh · 48V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 415000,
    synsolarisePrice: 'PKR 415,000',
    onlinePortalRate: 'PKR 435,000 – 475,000',
    priceNote: 'Late-2026 UP5000 / US5000 genuine Pylontech unit',
    imageSrc: '/assets/products/pylontech-lv.png',
    imageAlt: 'Pylontech modular 48V UP5000 LiFePO4 rack battery module',
    technicalSummary: 'Globally proven modular 48V rack LiFePO4 unit with 95% DoD',
    highlights: [
      '6,000+ cycles at 95% DoD with world-leading BMS stability',
      'Plug-and-play CAN/RS485 sync with GoodWe, Solis, Inverex & Itel',
      'Parallel stackable up to 16 modules (80 kWh) without extra hub',
    ],
  },
  {
    id: 'dyness-dl50c-5kwh',
    type: 'Batteries',
    brand: 'Dyness',
    modelName: 'Dyness DL5.0C 5.12 kWh Lithium (51.2V 100Ah)',
    seriesCategory: 'Smart Wall / Rack LiFePO4 ESS',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 405000,
    synsolarisePrice: 'PKR 405,000',
    onlinePortalRate: 'PKR 425,000 – 465,000',
    priceNote: 'Late-2026 Dyness DL5.0C official Wi-Fi BMS edition',
    imageSrc: '/assets/products/dyness-dl5c.jpg',
    imageAlt: 'Dyness DL5.0C 5.12 kWh 51.2V 100Ah LiFePO4 battery module',
    technicalSummary: 'Compact wall/floor 5.12 kWh LiFePO4 with Bluetooth/Wi-Fi smart BMS',
    highlights: [
      '6,000+ deep cycles & 1C peak continuous discharge capability',
      'Approved BMS match for GoodWe, Solis, Inverex Nitrox & Itel',
      'Expandable up to 50 parallel units (256 kWh) with OTA updates',
    ],
  },
  {
    id: 'goodwe-lynx-a5-5kwh',
    type: 'Batteries',
    brand: 'GoodWe',
    modelName: 'GoodWe Lynx Home A5 (5.12 kWh Wall/Floor)',
    seriesCategory: 'OEM Low-Voltage ESS · IP65',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 435000,
    synsolarisePrice: 'PKR 435,000',
    onlinePortalRate: 'PKR 455,000 – 495,000',
    priceNote: 'Late-2026 GoodWe Lynx Home U/A5 10-yr class unit',
    imageSrc: '/assets/products/goodwe-lynx-a5.jpg',
    imageAlt: 'GoodWe Lynx Home A5 5.12 kWh LiFePO4 energy storage battery',
    technicalSummary: 'Native GoodWe 5.12 kWh IP65 lithium battery for seamless SEMS sync',
    highlights: [
      'IP65 outdoor-capable wall & floor-mounted LiFePO4 battery',
      'Instant auto-recognition on GoodWe ES/Uniq & Solis/Inverex hybrids',
      'Remote firmware diagnostics & cell balancing via GoodWe SEMS',
    ],
  },
  {
    id: 'inverex-powerwall-5kwh',
    type: 'Batteries',
    brand: 'Inverex',
    modelName: 'Inverex PowerWall 5.12 kWh (51.2V 100Ah)',
    seriesCategory: 'IP65 Slim PowerWall LiFePO4',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 395000,
    synsolarisePrice: 'PKR 395,000',
    onlinePortalRate: 'PKR 415,000 – 450,000',
    priceNote: 'Late-2026 official Inverex PowerWall warranty edition',
    imageSrc: '/assets/products/inverex-powerwall-5kwh.png',
    imageAlt: 'Inverex PowerWall 51.2V 5.12 kWh lithium iron phosphate wall battery',
    technicalSummary: 'Original Inverex slim PowerWall tuned for Nitrox & tier-1 hybrids',
    highlights: [
      'Native plug-and-play BMS handshake with Inverex Nitrox 5G/SP',
      '6,000+ cycles at 80–90% DoD with integrated DC protection breaker',
      'Sleek IP65 wall cabinet suitable for covered porches & utility rooms',
    ],
  },
  {
    id: 'coretech-ct5120-5kwh',
    type: 'Batteries',
    brand: 'CoreTECH',
    modelName: 'CoreTECH CT5120 Pro 5.12 kWh (51.2V 100Ah)',
    seriesCategory: 'Smart LCD LiFePO4 Storage',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 295000,
    synsolarisePrice: 'PKR 295,000',
    onlinePortalRate: 'PKR 310,000 – 342,000',
    priceNote: 'Late-2026 Pakistan benchmark · Smart LCD BMS screen',
    imageSrc: '/assets/products/coretech-5kwh.jpg',
    imageAlt: 'CoreTECH CT5120 Pro 5.12 kWh 51.2V 100Ah LiFePO4 battery unit',
    technicalSummary: 'High-value 5.12 kWh CoreTECH lithium bank with live cell telemetry LCD',
    highlights: [
      'A-grade LiFePO4 prismatic cells with 6,000+ cycle endurance',
      'Built-in RS485/CAN bus for CoreTECH, Knox, Inverex & Solis hybrids',
      'Compact wall/floor steel chassis with carry handles & dual terminals',
    ],
  },
  {
    id: 'knox-lio-5kwh',
    type: 'Batteries',
    brand: 'Knox',
    modelName: 'Knox Powerwall 6 LIO 5.12 kWh (IP65)',
    seriesCategory: 'IP65 Wall-Mount LiFePO4 Battery',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 285000,
    synsolarisePrice: 'PKR 285,000',
    onlinePortalRate: 'PKR 300,000 – 335,000',
    priceNote: 'Late-2026 IP65 Powerwall 6 LIO market benchmark',
    imageSrc: '/assets/products/knox-lio-5kwh.webp',
    imageAlt: 'Knox Powerwall 6 LIO 5.12 kWh IP65 lithium solar battery',
    technicalSummary: 'Navy IP65 Knox lithium battery with circular touch BMS readout',
    highlights: [
      '6,000+ cycles with circular digital touch SOC & health monitor',
      'Universal CAN/RS485 protocol matching Knox, GoodWe & Nitrox',
      'IP65 dust/splash sealed body for reliable Pakistani heat durability',
    ],
  },
  {
    id: 'itel-2-5kwh-24v-lithium',
    type: 'Batteries',
    brand: 'Itel',
    modelName: 'Itel 2.56 kWh Lithium Battery (25.6V 100Ah)',
    seriesCategory: '24V Compact LiFePO4 · IPL-25100',
    capacityRating: '2.56 kWh · 25.6V 100Ah',
    capacityBand: '2.5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 98000,
    synsolarisePrice: 'PKR 98,000',
    onlinePortalRate: 'PKR 95,000 – 115,000',
    priceNote: 'Late-2026 24V compact lithium bank for 3 kW / 4 kW inverters',
    imageSrc: '/assets/products/itel-5kwh.jpg',
    imageAlt: 'Itel 2.56 kWh 25.6V 100Ah LiFePO4 compact lithium battery',
    technicalSummary: 'Compact 24V 100Ah LiFePO4 wall battery designed for 3–4 kW hybrid systems',
    highlights: [
      'Direct plug-and-play match for Itel 3 kW / 4 kW Pro 24V hybrid inverters',
      'Outlasts bulky acid/tubular batteries by 4× cycles with zero acid maintenance',
      'Built-in smart BMS thermal & over-charge protection inside sleek steel cabinet',
    ],
  },
  {
    id: 'itel-5kwh-lithium',
    type: 'Batteries',
    brand: 'Itel',
    modelName: 'Itel 5.12 kWh Lithium Battery (51.2V 100Ah)',
    seriesCategory: 'Low-Voltage LiFePO4 · IPL-51100',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 225000,
    synsolarisePrice: 'PKR 225,000',
    onlinePortalRate: 'PKR 235,000 – 255,000',
    priceNote: 'Late-2026 IPL-51100 official warranty benchmark',
    imageSrc: '/assets/products/itel-5kwh.jpg',
    imageAlt: 'Itel 5.12 kWh 51.2V 100Ah LiFePO4 solar lithium battery',
    technicalSummary: 'Compact wall/floor 51.2V LiFePO4 storage module with smart BMS',
    highlights: [
      'Automotive-grade LiFePO4 cells rated for 6,000+ deep cycles',
      'CAN / RS485 BMS auto-sync with Itel, Nitrox, Solis & GoodWe',
      'Compact steel enclosure with built-in DC breaker & LCD readout',
    ],
  },
  {
    id: 'crown-5kwh-lithium',
    type: 'Batteries',
    brand: 'Crown',
    modelName: 'Crown 5.12 kWh Lithium Battery (51.2V 100Ah)',
    seriesCategory: 'LiFePO4 Wall / Rack Storage',
    capacityRating: '5.12 kWh · 51.2V 100Ah',
    capacityBand: '5 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 235000,
    synsolarisePrice: 'PKR 235,000',
    onlinePortalRate: 'PKR 248,000 – 275,000',
    priceNote: 'Late-2026 benchmark · BMS comms cable included',
    imageSrc: '/assets/products/crown-5kwh.png',
    imageAlt: 'Crown 5.12 kWh 51.2V 100Ah LiFePO4 solar lithium battery cabinet',
    technicalSummary: '51.2V 100Ah LiFePO4 battery compatible with Crown, Knox & Zing inverters',
    highlights: [
      'Long-life LiFePO4 chemistry rated for 6,000+ cycles at 80% DoD',
      'Built-in smart BMS with RS485/CAN inverter synchronization',
      'Integrated DC circuit protection & wall/floor compact mounting',
    ],
  },
  {
    id: 'itel-10kwh-lithium',
    type: 'Batteries',
    brand: 'Itel',
    modelName: 'Itel Energy 10.24 kWh Lithium Battery (51.2V 200Ah)',
    seriesCategory: 'High-Capacity LiFePO4 · IPL-51200',
    capacityRating: '10.24 kWh · 51.2V 200Ah',
    capacityBand: '10 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 425000,
    synsolarisePrice: 'PKR 425,000',
    onlinePortalRate: 'PKR 420,000 – 455,000',
    priceNote: 'Verified Pakistan market benchmark · IPL-51200 (6,000+ cycles · Up to 32 parallel)',
    imageSrc: '/assets/products/itel-10kwh-hires.webp',
    imageAlt: 'Official iTel Energy 10.24 kWh 51.2V 200Ah LiFePO4 solar lithium battery unit',
    technicalSummary: 'Full-night residential AC & deep-cycle backup lithium bank with CAN 2.0 / RS485 / RS232 Smart BMS',
    highlights: [
      '10.24 kWh (51.2V 200Ah) A-grade LiFePO4 rated for 6,000+ cycles at 80% DoD',
      'Intelligent BMS supporting CAN 2.0, RS485 & RS232 closed-loop inverter sync',
      'Parallel expansion up to 32 units for 8 kW – 12 kW home & office hybrids',
    ],
  },
  {
    id: 'dyness-powerbrick-14kwh',
    type: 'Batteries',
    brand: 'Dyness',
    modelName: 'Dyness PowerBrick 14.3–16 kWh Heavy-Duty ESS',
    seriesCategory: 'Floor-Standing Wheeled LiFePO4 Tower',
    capacityRating: '14.33 – 16.0 kWh · 51.2V 280–314Ah',
    capacityBand: '15–20 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 595000,
    synsolarisePrice: 'PKR 595,000',
    onlinePortalRate: 'PKR 625,000 – 685,000',
    priceNote: 'Late-2026 PowerBrick Pro · Wheeled 280–314Ah ESS',
    imageSrc: '/assets/products/dyness-powerbrick.png',
    imageAlt: 'Dyness PowerBrick 14.3kWh to 16kWh floor-standing LiFePO4 battery cabinet',
    technicalSummary: 'High-capacity single-unit Dyness floor cabinet on heavy-duty casters',
    highlights: [
      '8,000+ cycle EV-grade cells with built-in Wi-Fi & fire-suppression ready',
      'Single 200A continuous BMS output replaces 3 separate 5 kWh racks',
      'Direct CAN/RS485 sync with GoodWe, Solis, Sungrow & Inverex Nitrox',
    ],
  },
  {
    id: 'itel-16kwh-lithium',
    type: 'Batteries',
    brand: 'Itel',
    modelName: 'Itel Energy 16.07 kWh Heavy-Duty Lithium (51.2V 314Ah)',
    seriesCategory: 'Extended Residential / Office Storage · 51.2V 314Ah',
    capacityRating: '16.07 kWh · 51.2V 314Ah',
    capacityBand: '15–20 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 585000,
    synsolarisePrice: 'PKR 585,000',
    onlinePortalRate: 'PKR 560,000 – 625,000',
    priceNote: 'Verified Pakistan market benchmark · 157A–200A BMS · 10-Yr Design Life',
    imageSrc: '/assets/products/itel-16kwh.jpg',
    imageAlt: 'High-resolution iTel Energy 16.07 kWh 51.2V 314Ah LiFePO4 wheeled lithium storage cabinet',
    technicalSummary: 'High-capacity single-cabinet 51.2V 314Ah iTel Energy bank with active BMS balancing & caster base',
    highlights: [
      '16.07 kWh (51.2V 314Ah) heavy-duty cells · 157A–200A continuous BMS discharge',
      '6,000+ deep cycles at 80% DoD with CAN 2.0 / RS485 active balancing',
      'Parallel expansion up to 32 units cleanly eliminating multi-rack jumper clutter',
    ],
  },
  {
    id: 'pylontech-16kwh-fidus-plus',
    type: 'Batteries',
    brand: 'Pylontech',
    modelName: 'Pylontech Fidus Plus 16 kWh Lithium Battery (51.2V 314Ah · IP65)',
    seriesCategory: 'Low-Voltage 51.2V LiFePO4 ESS · IP65',
    capacityRating: '16.07 kWh · 51.2V 314Ah · IP65',
    capacityBand: '15–20 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 625000,
    synsolarisePrice: 'PKR 625,000',
    onlinePortalRate: 'PKR 610,000 – 710,000',
    priceNote: 'Verified Pakistan market benchmark · 10-Yr Manufacturer Warranty · 8,000+ cycles',
    imageSrc: '/assets/products/pylontech-16kwh-fidus.jpg',
    imageAlt: 'Pylontech Fidus Plus 16 kWh 51.2V 314Ah IP65 LiFePO4 lithium battery cabinet',
    technicalSummary: 'Global Tier-1 Pylontech 16 kWh IP65 single-cabinet LiFePO4 bank with digital SOC display & DC isolator',
    highlights: [
      '16,075 Wh (51.2V 314Ah) LFP storage rated for 8,000+ cycles (~125–130 kg)',
      'IP65 dustproof & water-resistant chassis suited for indoor or sheltered walls',
      'CAN / RS485 sync with GoodWe LV, Solis, Sungrow & Nitrox + 10-Yr global warranty',
    ],
  },
  {
    id: 'goodwe-lynx-a-16kwh',
    type: 'Batteries',
    brand: 'GoodWe',
    modelName: 'GoodWe Lynx A G4 16.1 kWh LV Battery (GW16.1-BAT-LV-G10)',
    seriesCategory: 'Low-Voltage 51.2V LiFePO4 ESS · IP65',
    capacityRating: '16.1 kWh (≥14.9 kWh Usable) · 51.2V 314Ah · IP65',
    capacityBand: '15–20 kWh',
    voltagePlatform: 'LV-48V',
    unitPricePkr: 665000,
    synsolarisePrice: 'PKR 665,000',
    onlinePortalRate: 'PKR 645,000 – 760,000',
    priceNote: 'Verified Pakistan market benchmark · 10-Yr Official Warranty · 10,000 cycles',
    imageSrc: '/assets/products/goodwe-lynx-16kwh.png',
    imageAlt: 'GoodWe Lynx A G4 16.1 kWh 51.2V 314Ah IP65 low-voltage LiFePO4 lithium battery',
    technicalSummary: 'GoodWe flagship 16.1 kWh 51.2V IP65 low-voltage battery delivering 10 kW continuous (16 kW peak) with Smart BMS',
    highlights: [
      '16.1 kWh rated (≥14.9 kWh usable) 314Ah LFP cells rated up to 10,000 cycles',
      '157A charge / 200A discharge (10 kW continuous · 16 kW 15s peak) · IP65 rated',
      'Built-in circuit breaker, dual-terminal daisy chain (up to 30 units) & 10-Yr warranty',
    ],
  },
  {
    id: 'pylontech-hv-rack-stack',
    type: 'Batteries',
    brand: 'Pylontech',
    modelName: 'Pylontech Force H2 / HV Stack (14.2–16 kWh)',
    seriesCategory: 'High-Voltage Commercial & Villa HV ESS',
    capacityRating: '14.2 – 16.0 kWh · 384V+ HV Stack + BMS',
    capacityBand: '15–20 kWh',
    voltagePlatform: 'HV',
    unitPricePkr: 645000,
    synsolarisePrice: 'PKR 645,000',
    onlinePortalRate: 'PKR 675,000 – 745,000',
    priceNote: 'Late-2026 4-module HV stack + BMS/BTU control unit',
    imageSrc: '/assets/products/pylontech-hv.png',
    imageAlt: 'Pylontech high-voltage commercial LiFePO4 battery stack with BTU controller',
    technicalSummary: 'Series-stacked HV racks with BTU controller for 3-phase HV inverters',
    highlights: [
      'High-voltage architecture slashes DC cable losses on 10–25 kW plants',
      'Direct HV closed-loop sync with Solis S6 & Sungrow SH10RT / SH20T ESS',
      'Proven by Synsolarise on commercial HV + multi-module ESS projects',
    ],
  },
];

export interface BatteryCapacityIndicator {
  label: string;
  tooltip: string;
}

export function getBatteryCapacityIndicator(
  item: InverterBatteryProduct
): BatteryCapacityIndicator {
  const combined = `${item.capacityRating} ${item.technicalSummary} ${item.priceNote} ${item.highlights.join(' ')}`;

  const cycleMatch = combined.match(/(\d{1,2},\d{3}\+?)\s*(?:deep\s+|LiFePO4\s+)?cycles?/i);
  const dodMatch = combined.match(/(\d{2}(?:[–-]\d{2})?%)\s*DoD/i);
  const warrantyYearMatch = combined.match(/(\d{1,2}-Yr|\d{1,2}\s*Years?)/i);

  if (item.type === 'Batteries' || item.type === 'Power Banks') {
    const cyclePart = cycleMatch
      ? `${cycleMatch[1]} Cycles`
      : item.capacityBand === '2.5 kWh'
      ? '4,500+ Cycles'
      : '6,000+ Cycles';
    const normalizedLife = warrantyYearMatch
      ? warrantyYearMatch[1].replace(/yr/i, 'Yr')
      : null;
    const dodPart = dodMatch
      ? `${dodMatch[1]} DoD`
      : normalizedLife
      ? `${normalizedLife} Design Life`
      : item.voltagePlatform === 'HV'
      ? 'HV · 90% DoD'
      : '80–90% DoD';

    return {
      label: `${cyclePart} · ${dodPart}`,
      tooltip: `Battery lifespan & typical discharge depth: ${cyclePart}, ${dodPart}`,
    };
  }

  if (cycleMatch) {
    return {
      label: `Built-in ESS · ${cycleMatch[1]} Cycles`,
      tooltip: `Integrated LiFePO4 storage rated for ${cycleMatch[1]} cycles`,
    };
  }

  if (item.voltagePlatform === 'HV') {
    return {
      label: 'HV Battery Ready · 90%+ DoD BMS',
      tooltip: 'Supports High-Voltage LiFePO4 battery racks with smart BMS protection',
    };
  }

  if (/12V\s*\/\s*24V/i.test(item.capacityRating)) {
    return {
      label: '12V/24V Battery Ready · MPPT BMS',
      tooltip: 'Supports 12V or 24V tubular & LiFePO4 battery banks',
    };
  }

  if (/24V\s*\/\s*48V/i.test(item.capacityRating)) {
    return {
      label: '24V/48V Li-Ion Ready · 80–95% DoD',
      tooltip: 'Compatible with 24V or 48V LiFePO4 battery banks (80–95% DoD)',
    };
  }

  return {
    label: '48V/51.2V LiFePO4 BMS · 80–95% DoD',
    tooltip: 'Smart BMS sync for 48V/51.2V LiFePO4 batteries rated at 80–95% DoD',
  };
}

export const SOLAR_SOLUTION_PRICE_COMPARISONS: SolarSolutionPriceComparison[] = [
  {
    id: 'sol-3-6kw-aio',
    systemName: '3.6 kW All-in-One Power Hub + 8 kWh ESS',
    systemType: 'Hybrid + Lithium',
    dailyUnits: '14 – 18 Units / Day',
    idealFor: '2–3 Bed Apartments & Homes · Lights, Fans, Fridge & 1 AC',
    synsolariseTurnkeyPrice: 'PKR 595,000',
    onlineOrderPortalRange: 'PKR 640,000 – 710,000',
    includedScope: '6× 585W Panels · Itel IESS-3K680N (3.6 kW + 8 kWh LiFePO4) · L2 Frame & Protection',
  },
  {
    id: 'sol-6kw-hybrid',
    systemName: '6 kW – 6.6 kW LV Hybrid + 5 kWh Lithium',
    systemType: 'Hybrid + Lithium',
    dailyUnits: '24 – 30 Units / Day',
    idealFor: 'Load-Shedding Backup · 1–2 ACs + Full Home Essentials',
    synsolariseTurnkeyPrice: 'PKR 1,040,000',
    onlineOrderPortalRange: 'PKR 1,120,000 – 1,240,000',
    includedScope: '11× 585W Panels · 6 kW LV Hybrid (Solis/GoodWe/Itel/Nitrox) · 5.12 kWh LiFePO4 · CT & SPD',
  },
  {
    id: 'sol-8kw-hybrid',
    systemName: '8 kW LV Hybrid + 10 kWh Lithium',
    systemType: 'Hybrid + Lithium',
    dailyUnits: '32 – 40 Units / Day',
    idealFor: '10–14 Marla Homes · 2–3 ACs + Deep Overnight Backup',
    synsolariseTurnkeyPrice: 'PKR 1,385,000',
    onlineOrderPortalRange: 'PKR 1,490,000 – 1,680,000',
    includedScope: '14× 585W Panels · 8 kW LV Hybrid (Solis S6 / GoodWe ES / Itel) · 10.24 kWh LiFePO4',
  },
  {
    id: 'sol-10kw-hybrid',
    systemName: '10 kW LV Hybrid + 10 kWh Lithium Bank',
    systemType: 'Hybrid + Lithium',
    dailyUnits: '40 – 48 Units / Day',
    idealFor: 'Full-House Day & Night AC Backup · Heavy Appliances',
    synsolariseTurnkeyPrice: 'PKR 1,590,000',
    onlineOrderPortalRange: 'PKR 1,720,000 – 2,000,000',
    includedScope: '18× 585W Panels · 10 kW LV Hybrid · 10.24 kWh LiFePO4 · ATS Changeover & Earthing',
  },
  {
    id: 'sol-12kw-hybrid',
    systemName: '12 kW 3-Phase LV Hybrid + 16 kWh ESS',
    systemType: 'Commercial 3-Phase',
    dailyUnits: '50 – 62 Units / Day',
    idealFor: '1–2 Kanal Villas, Clinics & Offices (3–4 ACs + 3P Pumps)',
    synsolariseTurnkeyPrice: 'PKR 2,140,000',
    onlineOrderPortalRange: 'PKR 2,320,000 – 2,620,000',
    includedScope: '22× 585W Panels · Solis S6 12 kW LV / Itel 12 kW · 16.07 kWh LiFePO4 · MCCB & Earthing',
  },
  {
    id: 'sol-15kw-hybrid',
    systemName: '15 kW 3-Phase LV Hybrid + 16 kWh Lithium ESS',
    systemType: 'Commercial 3-Phase',
    dailyUnits: '60 – 75 Units / Day',
    idealFor: 'Commercial Clinics, Luxury Villas & Uninterrupted Backup',
    synsolariseTurnkeyPrice: 'PKR 2,420,000',
    onlineOrderPortalRange: 'PKR 2,650,000 – 3,100,000',
    includedScope: '26× 585W Panels · Solis S6 15 kW LV Hybrid · 16.07 kWh LiFePO4 · Bypass Switchgear',
  },
];

export const DEMAND_SPOTLIGHT_PACKAGES: DemandSpotlightPackage[] = [
  {
    id: 'demand-6kw-hybrid-5kwh',
    demandLabel: 'High Demand · Home Backup',
    title: '6 kW – 6.6 kW LV Hybrid Inverter + 5 kWh Lithium',
    capacitySummary: '6–6.6 kW Output · 5.12 kWh LiFePO4 Storage',
    configurationNote: 'Available with Solis S6 LV, GoodWe ES LV, Itel & Nitrox + AC/DC Protection',
    accentTone: 'emerald',
    specs: [
      'Runs 1 Inverter AC + fans, lights, fridge & Wi-Fi seamlessly',
      'Zero-export ready for use before green-meter net metering',
      'Clean AC/DC breaker & SPD protection enclosure integration',
    ],
  },
  {
    id: 'demand-10kw-hybrid-10kwh',
    demandLabel: 'Most Requested · Full House',
    title: '10 kW LV Hybrid Inverter + 10 kWh Lithium Bank',
    capacitySummary: '10 kW Output · 10.24 kWh LiFePO4 Storage',
    configurationNote: 'Available with Solis S6 LV, GoodWe ES Uniq LV, Nitrox 5G & Itel 51.2V',
    accentTone: 'blue',
    specs: [
      'Heavy-load backup for multiple ACs, motor pump & home appliances',
      'Dual smart AC outputs for automatic non-essential load shedding',
      'Full-night 51.2V 200Ah lithium discharge with BMS sync',
    ],
  },
  {
    id: 'demand-15kw-3phase-lv-hybrid',
    demandLabel: 'Commercial Demand · 3-Phase LV',
    title: '12–15 kW 3-Phase LV Hybrid + 16 kWh Lithium',
    capacitySummary: '12–15 kW · 400V 3-Phase · 48V LiFePO4 Bank',
    configurationNote: 'Solis S6-EH3P12K/15K LV or Itel 12 kW + 16.07 kWh LiFePO4 + Switchgear',
    accentTone: 'emerald',
    specs: [
      'Unbalanced 3-phase backup & zero-export smart meter control included',
      '290A 48V battery charge/discharge supports multi-AC commercial spaces',
      'Industrial MCCB, Type 1+2 SPD & dedicated copper earthing pit',
    ],
  },
  {
    id: 'demand-hv-commercial-ess',
    demandLabel: 'Industrial Demand · Solis / Sungrow HV ESS',
    title: '20 kW Commercial Hybrid + Pylontech HV Stack',
    capacitySummary: '20 kW 3-Phase Hybrid · Scalable HV Storage ESS',
    configurationNote: 'Solis S6 20 kW / Sungrow SH20T + Pylontech Force ESS Configuration On Demand',
    accentTone: 'blue',
    specs: [
      'Modular storage racks with closed-loop BMS & AFCI arc protection',
      'Supports up to 32 kWp PV arrays for plazas & cold storages',
      'Full commissioning, load testing & bypass switchgear protection',
    ],
  },
];

export const BRANDS_SHOWCASE: BrandItem[] = [
  {
    name: 'GoodWe',
    domain: 'Inverters & Lithium Storage',
    technologyNote: 'ES Uniq 6–10 kW IP66 LV Hybrids & Lynx A5 / A G4 16.1 kWh 51.2V LiFePO4',
  },
  {
    name: 'Solis',
    domain: 'Inverters & Power Electronics',
    technologyNote: 'S6-L-PLUS & 3-Phase LV/HV 6–20 kW IP66 hybrid inverters',
  },
  {
    name: 'Sungrow',
    domain: 'Inverters & Power Electronics',
    technologyNote: 'Tier-1 SH10RT & SH20T three-phase commercial hybrid ESS (IP65)',
  },
  {
    name: 'Itel Energy',
    domain: 'Power Banks, Inverters & Storage',
    technologyNote: 'Power Go/Tank 320Wh–1kWh, 1.6–12kW Pro/4kW/Sparta IP66 & 2.5–16kWh banks',
  },
  {
    name: 'Inverex',
    domain: 'Inverters & Lithium Storage',
    technologyNote: 'Veyron & Nitrox 5G IP65 LV hybrids + PowerWall 51.2V lithium',
  },
  {
    name: 'CoreTECH',
    domain: 'Inverters & Lithium Storage',
    technologyNote: 'ProGen & NexGen 1.6–8 kW LV hybrids and CT5120 Pro lithium banks',
  },
  {
    name: 'Pylontech',
    domain: 'Lithium Energy Storage',
    technologyNote: 'Low-voltage US/UP & high-voltage Force modular rack ESS',
  },
  {
    name: 'Dyness',
    domain: 'Lithium Energy Storage',
    technologyNote: 'DL5.0C & PowerBrick 5–16 kWh smart Wi-Fi LiFePO4 batteries',
  },
  {
    name: 'Knox',
    domain: 'Inverters & Lithium Storage',
    technologyNote: 'Krypton hybrid inverters & IP65 Powerwall 6 lithium storage',
  },
  {
    name: 'Zing',
    domain: 'Hybrid Solar Inverters',
    technologyNote: 'Dual-output 6–10 kW IP54 single-phase hybrid solar inverters',
  },
];

export const WHY_CHOOSE_POINTS: { number: string; title: string; detail: string }[] = [
  {
    number: '01.',
    title: 'Professional solar installation team',
    detail:
      'Dedicated field technicians and electrical installers trained in clean mounting, conduit routing, and safe termination practices.',
  },
  {
    number: '02.',
    title: 'Residential to industrial expertise',
    detail:
      'Scalable engineering workflow covering single-home rooftops, commercial plazas, and multi-inverter industrial plants.',
  },
  {
    number: '03.',
    title: 'Complete solar system solutions',
    detail:
      'Single-point responsibility from initial load study and layout planning through final testing and handover.',
  },
  {
    number: '04.',
    title: 'Advanced inverter technologies',
    detail:
      'Hands-on configuration across on-grid, hybrid, zero-export, and high-voltage three-phase inverter platforms.',
  },
  {
    number: '05.',
    title: 'Professional commissioning',
    detail:
      'Structured parameter programming, BMS handshake verification, CT calibration, and sustained load testing before handover.',
  },
  {
    number: '06.',
    title: 'Quality electrical installation',
    detail:
      'Neat trunking, ferrule-terminated wiring, properly rated conductors, and labeled AC/DC distribution enclosures.',
  },
  {
    number: '07.',
    title: 'Technical troubleshooting',
    detail:
      'Fast root-cause diagnostics for inverter faults, string imbalances, battery BMS alarms, and zero-export trips.',
  },
  {
    number: '08.',
    title: 'Reliable customer support',
    detail:
      'Direct consultation and responsive post-installation technical assistance led by Ayub Masih.',
  },
  {
    number: '09.',
    title: 'Complete AC/DC protection solutions',
    detail:
      'Full integration of MCBs, MCCBs, DC isolators, SPDs, changeover/bypass switches, earthing, and lightning protection.',
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Residential Projects',
  'Commercial Projects',
  'Industrial Projects',
  'On-Grid Installations',
  'Hybrid Installations',
  'High Voltage Battery Projects',
  'Inverter Installations',
  'Solar Accessories & Electrical Work',
];

export const PROJECT_CASES: ProjectCase[] = [
  {
    id: 'case-goodwe-triple-afo-wall',
    sector: 'residential',
    primaryCategory: 'Hybrid Installations',
    categories: [
      'Residential Projects',
      'Hybrid Installations',
      'High Voltage Battery Projects',
      'Inverter Installations',
      'Solar Accessories & Electrical Work',
    ],
    provenance: 'Actual Synsolarise Site',
    title: 'GoodWe Hybrid & Triple GoodWe Battery Bank with Twin AFO Fire Safety',
    location: 'Karachi Real Site · 24.8° N, 67.1° E',
    systemSizeKw: '15 kW',
    annualProductionKwh: '24,600 kWh',
    commissioningHighlight: '3× GoodWe Lithium Towers · Twin AFO Fire Balls · Digital DB',
    clientNeeds:
      'A multi-story Karachi residence required uninterrupted hybrid backup across heavy summer AC loads with industrial-grade fire suppression and recessed architectural finishing.',
    solutionProvided:
      'SYNSOLARISE commissioned a wall-mounted GoodWe hybrid inverter feeding three parallel floor-standing GoodWe lithium towers inside a backlit alcove, protected by dual AFO automatic fire balls, rotary changeover switching, and labeled AC/DC DBs.',
    equipmentDeployed: [
      'GoodWe Hybrid Inverter + 3× GoodWe Floor-Standing Lithium Towers',
      'Twin AFO Auto Thermal Fire Balls & Rotary Source Changeover',
      'Multi-Breaker AC/DC Protection DB with Digital Volt/Amp Telemetry',
    ],
    media: [
      {
        label: 'Completed Backlit Feature Wall',
        type: 'image',
        src: UPLOADED_MEDIA.goodweTripleBatteryShowcase,
        alt: 'Completed GoodWe hybrid inverter and triple GoodWe floor-standing lithium batteries with dual AFO fire balls',
      },
      {
        label: 'Wide Alcove & Switchgear',
        type: 'image',
        src: UPLOADED_MEDIA.goodweTripleBatteryWide,
        alt: 'Wide view of GoodWe hybrid inverter, three lithium cabinets, AFO fire suppression, and digital DB',
      },
      {
        label: 'Twin Active GoodWe Wall',
        type: 'image',
        src: UPLOADED_MEDIA.goodweDualActiveWall,
        alt: 'Wall-mounted GoodWe inverter paired with twin illuminated GoodWe batteries and SM metering box',
      },
      {
        label: '4-Tower Pre-Install Staging',
        type: 'image',
        src: UPLOADED_MEDIA.goodweQuadStagingVeranda,
        alt: 'Four GoodWe lithium towers lined up on site veranda with spirit level and tools prior to indoor mounting',
      },
    ],
  },
  {
    id: 'case-zing-solis-ess',
    sector: 'residential',
    primaryCategory: 'Inverter Installations',
    categories: [
      'Residential Projects',
      'Hybrid Installations',
      'Inverter Installations',
      'Solar Accessories & Electrical Work',
    ],
    provenance: 'Actual Synsolarise Site',
    title: 'Zing IP66 10 kW Hybrid & Solis + Zing 16 kWh Dual-Meter Commissioning',
    location: 'Karachi Real Sites · Clopal & CHNT Switchgear',
    systemSizeKw: '10 kW',
    annualProductionKwh: '16,400 kWh',
    commissioningHighlight: 'ZING-SP66-10KW + Solis Hybrid · 51.2V 314Ah (16 kWh) LiFePO4',
    clientNeeds:
      'Clients sought high-efficiency 10 kW hybrid systems with 16 kWh LiFePO4 storage, clean PVC trunking, and real-time phase voltage monitoring across essential and heavy circuits.',
    solutionProvided:
      'SYNSOLARISE wired both Zing IP66 10 kW (`ZING-SP66-10KW`) and Solis hybrid walls into Zing 51.2V 314Ah floor cabinets with Clopal and CHNT distribution boards, digital 228V/406V meters, and rotary maintenance bypasses.',
    equipmentDeployed: [
      'Zing IP66 10 kW Hybrid & Solis Multi-MPPT Hybrid Inverters',
      'Zing 51.2V 314Ah (16 kWh) Floor-Standing LiFePO4 Battery Cabinets',
      'Clopal & CHNT AC/DC Protection DBs with Live Voltage/Current Meters',
    ],
    media: [
      {
        label: 'Zing IP66 10 kW + 16 kWh Wall',
        type: 'image',
        src: UPLOADED_MEDIA.zing10kwCompleteWall,
        alt: 'Zing SP66-10KW IP66 hybrid inverter wired to Zing 51.2V 314Ah LiFePO4 battery and Clopal protection DB',
      },
      {
        label: 'Solis + Zing Field Wiring',
        type: 'image',
        src: UPLOADED_MEDIA.solisZingWiringInProgress,
        alt: 'Solis hybrid inverter connected with orange DC battery cables to Zing battery and live dual 406V/229V meters',
      },
      {
        label: 'Zing vs Solis Showcase',
        type: 'image',
        src: UPLOADED_MEDIA.zingAllInOneBanner,
        alt: 'Synsolarise installation comparison showing Zing All-In-One ESS System and Solis Inverter plus Zing Battery',
      },
    ],
  },
  {
    id: 'case-commercial-hv-storage',
    sector: 'commercial',
    primaryCategory: 'High Voltage Battery Projects',
    categories: [
      'Commercial Projects',
      'Hybrid Installations',
      'High Voltage Battery Projects',
      'Inverter Installations',
    ],
    provenance: 'Actual Synsolarise Site',
    title: 'Dual Solis High-Voltage Inverters & 11-Module Pylontech HV ESS',
    location: 'Karachi Real Site · 50 kW + 50 kW Parallel HV Bank',
    systemSizeKw: '100 kW',
    annualProductionKwh: '158,000 kWh',
    commissioningHighlight: '11 Pylontech HV Modules · SC1000 BMS · Galvanized Cable Tray',
    clientNeeds:
      'The commercial facility required high-capacity three-phase solar power backed by a modular high-voltage lithium rack capable of heavy surge loads with industrial trunking.',
    solutionProvided:
      'Synsolarise engineers mounted dual Solis high-voltage inverters fed through heavy galvanized metal trunking alongside a 2-column 11-module Pylontech HV rack governed by the SC1000 controller and lockable steel switchgear.',
    equipmentDeployed: [
      'Dual Solis High-Voltage Hybrid Inverters in Parallel Configuration',
      '11 Pylontech HV Battery Modules + SC1000 BMS Controller Rack',
      'Galvanized Sheet-Metal Cable Ducting & Industrial Steel Breaker Cabinet',
    ],
    media: [
      {
        label: 'Completed HV Wall & Pylontech Rack',
        type: 'image',
        src: UPLOADED_MEDIA.solisPylontechCompletedRoom,
        alt: 'Completed Solis HV inverter with galvanized metal ducting, steel cabinet, and 11-module Pylontech HV rack in Karachi',
      },
      {
        label: 'Team Commissioning Live',
        type: 'image',
        src: UPLOADED_MEDIA.teamDualSolisCommissioning,
        alt: 'Synsolarise engineering team commissioning dual Solis HV inverters beside 11-module Pylontech battery bank',
      },
      {
        label: 'Pylontech SC1000 Rack Close-Up',
        type: 'image',
        src: UPLOADED_MEDIA.pylontech11ModuleRackCloseup,
        alt: 'Close-up of 11-module Pylontech HV battery stack wired to SC1000 controller with orange HV harnesses',
      },
      {
        label: 'Site Walkthrough Video',
        type: 'video',
        src: UPLOADED_MEDIA.promoVideo,
        alt: 'Synsolarise 50 kW plus 50 kW high-voltage solar and 11 Pylontech HV battery installation walkthrough video',
      },
    ],
  },
  {
    id: 'case-karachi-elevated-canopy',
    sector: 'commercial',
    primaryCategory: 'Solar Accessories & Electrical Work',
    categories: [
      'Residential Projects',
      'Commercial Projects',
      'On-Grid Installations',
      'Solar Accessories & Electrical Work',
    ],
    provenance: 'Actual Synsolarise Site',
    title: 'Karachi Elevated Bifacial Rooftop Solar Canopy & Steel Framing',
    location: 'Karachi Real Site · Heavy-Duty Steel Truss',
    systemSizeKw: '30 kW',
    annualProductionKwh: '48,500 kWh',
    commissioningHighlight: 'H-Beam & Round Pillar Framing · Concrete Footings · Cable Tray',
    clientNeeds:
      'The client wanted full usable shade across a tiled Karachi terrace while capturing rear-side bifacial solar gains and protecting roof waterproofing.',
    solutionProvided:
      'SYNSOLARISE fabricated an elevated high-clearance structural steel solar canopy anchored into grouted concrete pedestal pads, complete with multi-bay purlins, cable trays, and dressed DC string loops.',
    equipmentDeployed: [
      'N-Type Bifacial Solar Modules on High-Clearance Elevated Canopy',
      'Painted Round Steel Columns, H-Beam Girders & Grouted Concrete Pads',
      'Perforated DC Cable Trays & UV-Dressed Rooftop String Loops',
    ],
    media: [
      {
        label: 'Elevated Bifacial Canopy View',
        type: 'image',
        src: UPLOADED_MEDIA.rooftopElevatedCanopyUnderside,
        alt: 'Elevated bifacial rooftop solar array mounted on heavy-duty steel canopy structure in Karachi',
      },
      {
        label: 'Dual-Bay Array & Cable Tray',
        type: 'image',
        src: UPLOADED_MEDIA.rooftopDualBaySteelArray,
        alt: 'Multi-bay elevated solar rooftop canopy with overhead cable tray spanning Karachi building',
      },
      {
        label: 'Engineer Site Inspection',
        type: 'image',
        src: UPLOADED_MEDIA.teamLeadRooftopInspection,
        alt: 'Synsolarise site engineer inspecting elevated rooftop steel solar framing in Karachi',
      },
      {
        label: 'Concrete Pedestal Columns',
        type: 'image',
        src: UPLOADED_MEDIA.rooftopConcreteFootingsStructure,
        alt: 'Elevated steel solar canopy pillars anchored in concrete terrace footings',
      },
    ],
  },
  {
    id: 'case-40kw-goodwe-powerwall',
    sector: 'commercial',
    primaryCategory: 'Hybrid Installations',
    categories: [
      'Commercial Projects',
      'Hybrid Installations',
      'High Voltage Battery Projects',
      'Inverter Installations',
    ],
    provenance: 'Actual Synsolarise Site',
    title: '40 kW Dual-20 kW Hybrid Inverters & 6× 16 kWh GoodWe Battery Wall',
    location: 'Completed Flagship Hybrid Bank · Parallel Sync',
    systemSizeKw: '40 kW',
    annualProductionKwh: '64,200 kWh',
    commissioningHighlight: 'Dual 20 kW Hybrid + 96 kWh (6× 16 kWh) GoodWe LiFePO4',
    clientNeeds:
      'The property required continuous off-grid capable solar and massive lithium reserve to handle central HVAC, pumps, and nighttime autonomy without generator reliance.',
    solutionProvided:
      'SYNSOLARISE engineered dual 20 kW three-phase hybrid inverters feeding six synchronized 16 kWh GoodWe LiFePO4 cabinets (96 kWh total storage), complete with dual distribution switchgear and parallel BMS communications.',
    equipmentDeployed: [
      '2× 20 kW Three-Phase Hybrid Solar Inverters in Parallel',
      '6× 16 kWh GoodWe Lithium Power Wall Cabinets (96 kWh ESS)',
      'Dual AC/DC Breaker Switchboards & Structural Busbar Trunking',
    ],
    media: [
      {
        label: '40 kW + 6× 16 kWh Wall',
        type: 'image',
        src: UPLOADED_MEDIA.dual20kwGoodweWall,
        alt: 'Dual 20 kW hybrid solar inverters paired with six 16 kWh GoodWe lithium batteries installed by Synsolarise',
      },
      {
        label: '9+9 String Walkway Frame',
        type: 'image',
        src: UPLOADED_MEDIA.solarStructureBlueprint,
        alt: 'Ayub Masih solar structure CAD layout showing 9+9 panels 2-string frame with and without GI grating walkway',
      },
    ],
  },
  {
    id: 'case-itel-50kw-hv-storage',
    sector: 'industrial',
    primaryCategory: 'Commercial Projects',
    categories: [
      'Commercial Projects',
      'Industrial Projects',
      'High Voltage Battery Projects',
      'Inverter Installations',
    ],
    provenance: 'Actual Synsolarise Site',
    title: '50 kW Three-Phase iTel IP66 Hybrid & 51.2 kWh HV Battery Stack',
    location: 'Commercial & Industrial Plant · IHY-50KH3S',
    systemSizeKw: '50 kW',
    annualProductionKwh: '79,500 kWh',
    commissioningHighlight: 'iTel 50 kW 3-Phase IP66 · 51.2 kWh HV 51V 100Ah Stack',
    clientNeeds:
      'A high-load commercial facility needed an IP66 three-phase hybrid architecture capable of managing daytime peak demand, grid feed-in control, and high-voltage battery backup.',
    solutionProvided:
      'SYNSOLARISE deployed the iTel 50 kW three-phase IP66 hybrid inverter paired with a modular HV 51V 100Ah stack (51.2 kWh usable cluster) and engineered 14-gauge hot-dip galvanized solar framing.',
    equipmentDeployed: [
      'iTel Solar 50 kW 3-Phase Hybrid Inverter (IHY-50KH3S · IP66)',
      '51.2 kWh Modular High-Voltage Lithium Rack Stack',
      '8000-Series I-Beam Girder & 4" Round Pipe GI Structure',
    ],
    media: [
      {
        label: '50 kW + 51.2 kWh Package',
        type: 'image',
        src: UPLOADED_MEDIA.itel50kw51kwhTeam,
        alt: 'iTel Energy and Synsolarise Team 50 kW 3-phase hybrid inverter with 51.2 kWh HV battery stack',
      },
      {
        label: 'IHY-50KH3S 50kW Specs',
        type: 'image',
        src: UPLOADED_MEDIA.itel50kwInverter,
        alt: 'iTel Solar 50 kW 3-Phase IP66 hybrid inverter technical showcase',
      },
      {
        label: 'Modular HV Battery Tower',
        type: 'image',
        src: UPLOADED_MEDIA.itel3pHvStack,
        alt: 'iTel Solar 3-phase inverter mounted beside multi-module HV lithium storage stack',
      },
    ],
  },
  {
    id: 'case-residential-sparta',
    sector: 'residential',
    primaryCategory: 'Residential Projects',
    categories: [
      'Residential Projects',
      'Hybrid Installations',
      'Inverter Installations',
      'Solar Accessories & Electrical Work',
    ],
    provenance: 'Actual Synsolarise Site',
    title: '12-Panel L2 Rooftop & 10 kW Lithium Hybrid Residence',
    location: 'Completed Residential Site · IP66 Hybrid System',
    systemSizeKw: '6.6 kW',
    annualProductionKwh: '10,850 kWh',
    commissioningHighlight: '12 Panels on L2 Frame · 10 kW Li-Ion Storage',
    clientNeeds:
      'The homeowner needed dependable daytime solar power paired with quiet, automatic lithium battery backup to keep essential home loads running smoothly during grid outages.',
    solutionProvided:
      'Synsolarise installed 12 solar panels on a galvanized L2 rooftop structure, mounted an IP66 6.6 kW Sparta Series hybrid inverter with a 10 kW lithium-ion battery, and wired a complete AC/DC protection and changeover enclosure.',
    equipmentDeployed: [
      '12 Solar Panels on Galvanized L2 Mounting Frame',
      'IP66 6.6 kW Hybrid Inverter & 10 kW Lithium-Ion Battery',
      'AC/DC Distribution Box, Breakers, SPD & Changeover Protection',
    ],
    media: [
      {
        label: 'On-Site Inverter & Battery Room',
        type: 'image',
        src: UPLOADED_MEDIA.onsiteInverterTeam,
        alt: 'Synsolarise team standing beside installed IP66 inverter, protection distribution board, and lithium battery',
      },
      {
        label: 'Site Completed Showcase',
        type: 'image',
        src: UPLOADED_MEDIA.siteCompletedPoster,
        alt: 'Completed Synsolarise 12-panel L2 frame residential solar installation with IP66 6.6 kW inverter and 10 kW lithium-ion battery',
      },
      {
        label: '6-Step Installation Process',
        type: 'image',
        src: UPLOADED_MEDIA.stepByStepPoster,
        alt: 'Synsolarise step-by-step installation workflow showing inverter unboxing, panel fitting, battery fitting, wiring, and testing',
      },
    ],
  },
  {
    id: 'case-commercial-ongrid-zero-export',
    sector: 'commercial',
    primaryCategory: 'Commercial Projects',
    categories: [
      'Commercial Projects',
      'On-Grid Installations',
      'Inverter Installations',
    ],
    provenance: 'Illustrative Reference Sample',
    title: 'Commercial Plaza On-Grid & Zero Export Rooftop Array',
    location: 'Reference Sample · Three-Phase 400V',
    systemSizeKw: '150 kW',
    annualProductionKwh: '228,000 kWh',
    commissioningHighlight: 'Smart Meter + CT Zero Export · Net Metering Ready',
    clientNeeds:
      'Commercial plazas and office buildings face steep daytime air-conditioning and elevator electricity bills while needing strict export limitation before utility net-metering approval.',
    solutionProvided:
      'Sample configuration deploying multi-MPPT commercial string inverters, three-phase smart meters with split-core CT sensors for zero-export control, and weatherproof AC/DC protection boxes.',
    equipmentDeployed: [
      'Three-Phase Commercial String Inverters (On-Grid / Zero Export)',
      'Bidirectional Smart Meter & Split-Core CT Sensors',
      'IP66 AC/DC Distribution Boards & Type 1+2 Surge Arresters',
    ],
    media: [
      {
        label: 'After · Inverter & Switchgear',
        type: 'image',
        src: GENERATED_IMAGES.commissioning,
        alt: 'Sample commercial solar inverter commissioning and AC distribution testing',
      },
      {
        label: 'Before / Mounting & Earthing',
        type: 'image',
        src: GENERATED_IMAGES.mountingCabling,
        alt: 'Sample anodized solar mounting structure with UV-rated DC cabling and copper earthing strap',
      },
    ],
  },
  {
    id: 'case-industrial-epc',
    sector: 'industrial',
    primaryCategory: 'Industrial Projects',
    categories: [
      'Industrial Projects',
      'On-Grid Installations',
      'Solar Accessories & Electrical Work',
    ],
    provenance: 'Illustrative Reference Sample',
    title: 'Industrial Manufacturing Plant Solar & Switchgear Integration',
    location: 'Reference Sample · 415V LT / Industrial Grid',
    systemSizeKw: '500 kW',
    annualProductionKwh: '765,000 kWh',
    commissioningHighlight: '1500V DC Protection · MCCB & Earthing Grid',
    clientNeeds:
      'Industrial facilities require megawatt-class daytime cost reduction engineered with high fault-capacity breakers, generator/grid synchronization, and lightning protection.',
    solutionProvided:
      'Sample industrial architecture utilizing wind-rated mounting structures, 1500V DC isolators and breakers, high-Icu MCCB switchgear, automatic changeover/bypass, and low-impedance earthing.',
    equipmentDeployed: [
      'High-Capacity Industrial String Inverters & XLPE AC Feeders',
      '800A MCCB Switchboard, Automatic Changeover & Bypass',
      'IEC 62305 Lightning Protection & Copper-Bonded Earth Pits',
    ],
    media: [
      {
        label: 'After · Completed Industrial Array',
        type: 'image',
        src: GENERATED_IMAGES.hero,
        alt: 'Sample industrial rooftop photovoltaic array with galvanized electrical conduit runs',
      },
      {
        label: 'Protection Distribution Panel',
        type: 'image',
        src: GENERATED_IMAGES.distributionPanel,
        alt: 'Sample industrial AC and DC protection box with MCCB, MCB, SPD, and smart energy meter',
      },
    ],
  },
  {
    id: 'case-accessories-electrical-work',
    sector: 'residential',
    primaryCategory: 'Solar Accessories & Electrical Work',
    categories: [
      'Residential Projects',
      'Solar Accessories & Electrical Work',
      'Hybrid Installations',
    ],
    provenance: 'Illustrative Reference Sample',
    title: 'AC/DC Protection Panel, Earthing & Mounting Craftsmanship',
    location: 'Reference Sample · IEC Electrical Protection',
    systemSizeKw: '15 kW',
    annualProductionKwh: '23,400 kWh',
    commissioningHighlight: 'Complete AC/DC Protection · Bonded Earthing',
    clientNeeds:
      'Home and facility owners upgrading existing solar systems often require properly coordinated breakers, surge arresters, changeover bypasses, and dedicated earthing to eliminate tripping and surge risks.',
    solutionProvided:
      'Sample protection retrofit combining factory-dressed AC/DC distribution boxes, rotary DC isolators, Type 2 SPDs, maintenance bypass switching, and braided structural copper grounding.',
    equipmentDeployed: [
      'AC & DC Circuit Breakers, DC Isolators & Type 2 SPDs',
      'Changeover & Maintenance Bypass Switch Assembly',
      '4mm²/6mm² TÜV DC Cable, IP68 Connectors & Copper Earthing',
    ],
    media: [
      {
        label: 'AC/DC Protection Box',
        type: 'image',
        src: GENERATED_IMAGES.distributionPanel,
        alt: 'Sample wired AC/DC solar protection box with DC isolator, MCBs, MCCB, SPD, and smart meter',
      },
      {
        label: 'Mounting & Copper Earthing',
        type: 'image',
        src: GENERATED_IMAGES.mountingCabling,
        alt: 'Sample anodized solar mounting rail with bonded copper earthing and solar DC connectors',
      },
    ],
  },
];

export type FaqCategory =
  | 'All'
  | 'Solar Installation'
  | 'Net Metering'
  | 'Maintenance & Protection';

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'All',
  'Solar Installation',
  'Net Metering',
  'Maintenance & Protection',
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-planning-sizing',
    category: 'Solar Installation',
    question: 'How does SYNSOLARISE plan and size a solar system for my home, shop, or factory?',
    answer:
      'We evaluate your electricity bills, connected daytime and nighttime loads, roof orientation, and backup goals before recommending panel capacity, inverter type, mounting structure (such as L2 or elevated frames), and matching AC/DC protection switchgear.',
  },
  {
    id: 'faq-system-types',
    category: 'Solar Installation',
    question: 'What is the difference between on-grid, hybrid, and zero-export solar systems?',
    answer:
      'On-grid systems synchronize with the utility grid and export surplus solar power for net metering. Hybrid systems combine solar panels with battery storage so essential loads stay powered during outages. Zero-export systems use a smart meter and CT sensors to match site demand dynamically without feeding power back into the grid.',
  },
  {
    id: 'faq-hv-battery',
    category: 'Solar Installation',
    question:
      'Can SYNSOLARISE install high-voltage lithium battery storage for larger homes or commercial and industrial sites?',
    answer:
      'Yes. We design, wire, and commission high-voltage lithium battery banks—including multi-module racks, Battery Control Unit (BTU) integration, parallel configurations, and closed-loop BMS communication with compatible high-voltage inverters.',
  },
  {
    id: 'faq-protection-gear',
    category: 'Solar Installation',
    question: 'What AC and DC electrical protection equipment is included in an installation?',
    answer:
      'Depending on system size, installations integrate properly rated AC and DC circuit breakers, MCBs and MCCBs, lockable DC isolators, Surge Protection Devices (SPD), weatherproof AC/DC distribution boxes, changeover and bypass switches, dedicated earthing pits, and lightning protection.',
  },
  {
    id: 'faq-net-metering-how',
    category: 'Net Metering',
    question: 'How does net metering work with an on-grid or hybrid solar system?',
    answer:
      'During sunny hours, surplus electricity generated beyond your site consumption is exported to the utility grid through a bidirectional smart meter, offsetting electricity units imported at night or during peak demand according to your local utility rules.',
  },
  {
    id: 'faq-before-net-metering',
    category: 'Net Metering',
    question:
      'Can I use my solar system safely before net metering approval is completed?',
    answer:
      'Yes. SYNSOLARISE installs and configures zero-export devices with CT sensors and smart meters so your system powers your daytime load immediately while limiting reverse power export until your bidirectional meter is commissioned.',
  },
  {
    id: 'faq-commercial-ct',
    category: 'Net Metering',
    question:
      'How do smart meters and CT sensors prevent reverse export on commercial and industrial feeders?',
    answer:
      'Split-core or solid-core Current Transformers (CTs) measure real-time current direction across all three phases at the main incomer. The smart meter communicates via RS485 to the inverter so solar output throttles smoothly to match active facility load.',
  },
  {
    id: 'faq-routine-maintenance',
    category: 'Maintenance & Protection',
    question: 'What routine maintenance does a solar energy installation require?',
    answer:
      'Solar panels should be washed periodically with clean water to clear dust and bird droppings, while electrical rooms benefit from periodic inspection of breaker tightness, SPD indicator flags, earthing pit moisture, and inverter firmware or fault logs.',
  },
  {
    id: 'faq-changeover-bypass',
    category: 'Maintenance & Protection',
    question:
      'Why do SYNSOLARISE installations include changeover and bypass switches?',
    answer:
      'Automatic changeover systems manage seamless source switching between solar, battery, grid, and backup sources, while dedicated bypass switches allow your building to draw utility power directly if an inverter ever needs maintenance or parameter servicing.',
  },
  {
    id: 'faq-commissioning-troubleshooting',
    category: 'Maintenance & Protection',
    question:
      'Does SYNSOLARISE provide inverter programming, troubleshooting, and post-installation support?',
    answer:
      'Yes. Beyond initial installation, we handle inverter parameter configuration, BMS communication setup, zero-export testing, fault diagnostics, and technical support led by Ayub Masih (03453273342 / 03082347023).',
  },
];

export type LoadApplianceCategory =
  | 'Cooling & Climate'
  | 'Lighting & Living'
  | 'Kitchen & Appliances'
  | 'Motors & Heavy Load';

export interface LoadApplianceItem {
  id: string;
  name: string;
  category: LoadApplianceCategory;
  watts: number;
  surgeMultiplier?: number;
  note: string;
}

export interface HomeLoadPreset {
  id: string;
  label: string;
  subtitle: string;
  quantities: Record<string, number>;
}

export const LOAD_APPLIANCE_CATEGORIES: LoadApplianceCategory[] = [
  'Cooling & Climate',
  'Lighting & Living',
  'Kitchen & Appliances',
  'Motors & Heavy Load',
];

export const HOME_LOAD_APPLIANCES: LoadApplianceItem[] = [
  {
    id: 'inverter-ac-15',
    name: '1.5 Ton Inverter AC',
    category: 'Cooling & Climate',
    watts: 1500,
    surgeMultiplier: 1.25,
    note: 'Average running draw after compressor stabilizes',
  },
  {
    id: 'inverter-ac-10',
    name: '1.0 Ton Inverter AC',
    category: 'Cooling & Climate',
    watts: 1100,
    surgeMultiplier: 1.25,
    note: 'Bedroom / small office inverter split unit',
  },
  {
    id: 'air-cooler',
    name: 'Room Air Cooler',
    category: 'Cooling & Climate',
    watts: 180,
    note: 'Evaporative cooler fan & water pump',
  },
  {
    id: 'ceiling-fan',
    name: 'Ceiling Fan',
    category: 'Cooling & Climate',
    watts: 75,
    note: 'Standard AC or DC-inverter ceiling fan',
  },
  {
    id: 'led-light',
    name: 'LED Bulb / Tube Light',
    category: 'Lighting & Living',
    watts: 18,
    note: 'Indoor & outdoor LED lighting fixture',
  },
  {
    id: 'led-tv',
    name: 'LED TV & Media Box',
    category: 'Lighting & Living',
    watts: 120,
    note: 'Smart TV & set-top box',
  },
  {
    id: 'wifi-cctv',
    name: 'Wi-Fi Router & CCTV',
    category: 'Lighting & Living',
    watts: 45,
    note: '24/7 continuous internet & security DVR load',
  },
  {
    id: 'laptop-pc',
    name: 'Laptop / Desktop PC',
    category: 'Lighting & Living',
    watts: 180,
    note: 'Home office computer & monitor setup',
  },
  {
    id: 'refrigerator',
    name: 'Refrigerator',
    category: 'Kitchen & Appliances',
    watts: 220,
    surgeMultiplier: 1.4,
    note: 'Home double-door / inverter fridge',
  },
  {
    id: 'deep-freezer',
    name: 'Deep Freezer',
    category: 'Kitchen & Appliances',
    watts: 300,
    surgeMultiplier: 1.4,
    note: 'Chest or upright freezer unit',
  },
  {
    id: 'microwave-kettle',
    name: 'Microwave / Electric Kettle',
    category: 'Kitchen & Appliances',
    watts: 1200,
    note: 'Short-duration high-wattage kitchen load',
  },
  {
    id: 'iron',
    name: 'Electric Iron',
    category: 'Kitchen & Appliances',
    watts: 1000,
    note: 'Intermittent pressing load',
  },
  {
    id: 'water-pump',
    name: 'Water Pump / Motor (1 HP)',
    category: 'Motors & Heavy Load',
    watts: 750,
    surgeMultiplier: 2.0,
    note: 'Requires inverter motor-start surge headroom',
  },
  {
    id: 'washing-machine',
    name: 'Washing Machine',
    category: 'Motors & Heavy Load',
    watts: 500,
    surgeMultiplier: 1.4,
    note: 'Automatic / semi-automatic washer load',
  },
];

export const HOME_LOAD_PRESETS: HomeLoadPreset[] = [
  {
    id: 'essential-home',
    label: 'Essential Home (5–6 kW)',
    subtitle: '1 AC · 4 Fans · 8 Lights · Fridge · TV',
    quantities: {
      'inverter-ac-15': 1,
      'ceiling-fan': 4,
      'led-light': 8,
      refrigerator: 1,
      'led-tv': 1,
      'wifi-cctv': 1,
    },
  },
  {
    id: 'family-home',
    label: 'Family Home (8–10 kW)',
    subtitle: '2 ACs · 6 Fans · 14 Lights · Fridge · Pump',
    quantities: {
      'inverter-ac-15': 2,
      'ceiling-fan': 6,
      'led-light': 14,
      refrigerator: 1,
      'deep-freezer': 1,
      'led-tv': 1,
      'wifi-cctv': 1,
      'water-pump': 1,
    },
  },
  {
    id: 'large-villa',
    label: 'Large Home / Office (15 kW+)',
    subtitle: '4 ACs · 10 Fans · 24 Lights · 2 Fridges · Pump',
    quantities: {
      'inverter-ac-15': 3,
      'inverter-ac-10': 1,
      'ceiling-fan': 10,
      'led-light': 24,
      refrigerator: 2,
      'wifi-cctv': 1,
      'laptop-pc': 2,
      'water-pump': 1,
      'washing-machine': 1,
    },
  },
];

const EXACT_POINT_DETAILS: Record<string, string> = {
  // Services A-I Deliverables
  'Home solar installations':
    'Complete rooftop site survey, L2/elevated structure anchoring with stainless fasteners, string routing in UV-conduit, inverter mounting, and full load testing for homes.',
  'On-grid solar systems':
    'Utility-synchronized grid-tied PV systems sized to offset daytime bills and export surplus electricity through bidirectional net metering.',
  'Hybrid solar systems':
    'Dual-source solar + lithium battery + utility grid integration keeping essential ACs, fans, fridge, and lighting powered seamlessly during outages.',
  'Off-grid solar systems':
    'Standalone solar generation and deep-cycle/lithium battery architecture built for sites with unreliable or absent utility grid supply.',
  'Battery backup solutions':
    '48V / 51.2V LiFePO4 and modular battery banks engineered with DC MCCBs, fused disconnectors, and closed-loop BMS communication.',
  'Solar system upgrades':
    'Expanding existing PV strings, replacing legacy inverters with higher-capacity hybrid units, and adding lithium storage or proper AC/DC protection.',
  'Shops and offices':
    'Compact daytime solar setups mounted cleanly to power showroom lighting, POS counters, computers, and split ACs during business hours.',
  'Commercial buildings':
    'Three-phase commercial arrays designed around peak daytime tariff windows with organized electrical rooms and labeled distribution panels.',
  'Shopping plazas':
    'Multi-tenant rooftop solar with three-phase smart metering, CT export control, and safe common-area changeover switchgear.',
  'Commercial hybrid systems':
    'Three-phase hybrid inverter systems providing uninterrupted backup for elevators, server rooms, clinics, and commercial lighting.',
  'Commercial energy storage':
    'Scalable multi-rack 48V or High-Voltage LiFePO4 battery rooms configured for peak shaving and extended commercial backup.',
  'Industrial solar installations':
    'High-yield industrial PV arrays engineered for factory roofs with 1500V DC cabling, wind-rated frames, and industrial switchgear integration.',
  'Large-scale hybrid systems':
    'Parallel-synchronized multi-inverter hybrid architectures delivering reliable backup and power-factor stability for heavy industrial loads.',
  'High-capacity inverter installations':
    'Precision wall/skid mounting, torque-checked AC/DC busbars, thermal clearance planning, and commissioning for 30 kW–100+ kW inverters.',
  'Industrial battery storage':
    'High-voltage commercial ESS cabinets with BTU supervision, fire-rated separation, and coordinated DC fault-clearing MCCBs.',
  'Complete electrical integration':
    'End-to-end busbar, LT panel tie-in, ATS changeover, CT metering, lightning protection, and low-resistance copper earthing pits.',
  'Industrial solar commissioning':
    'Multi-stage insulation resistance verification, string Voc/Isc logging, CT polarity calibration, and sustained thermal load testing.',
  'On-grid inverter installation':
    'Secure mounting in ventilated shade zones with AC/DC isolators, SPD protection, and dedicated copper grounding.',
  'Grid synchronization':
    'Matching utility phase sequence, frequency window, and anti-islanding compliance before closing main AC breakers.',
  'Net metering support':
    'Technical documentation, single-line diagrams, earthing verification, and meter-ready wiring aligned with green-meter standards.',
  'Smart meter integration':
    'Installing and wiring 1-phase or 3-phase bidirectional RS485 smart meters to track import, export, and real-time building demand.',
  'System configuration and testing':
    'Configuring grid codes, MPPT operating modes, Wi-Fi cloud monitoring, and verifying real-time output under load.',
  'Zero export device installation':
    'Integrating smart meters, data loggers, and export controllers so generated solar power stays strictly inside your facility.',
  'Smart meter configuration':
    'Setting RS485 baud rates, Modbus addresses, and export-limit thresholds between the meter and solar inverter.',
  'CT sensor installation':
    'Clamping split-core or solid-core Current Transformers onto main L1/L2/L3 incomer phases with verified directional arrow alignment.',
  'Export limitation configuration':
    'Programming dynamic throttling curves so inverters instantly scale output down to match active site consumption.',
  'Zero export testing and commissioning':
    'Simulating sudden load drops and verifying zero reverse current into the utility meter across all phases.',
  'Hybrid inverter installation':
    'Installing single-phase or three-phase hybrid units with separated essential backup and heavy non-essential AC outputs.',
  'Solar and battery integration':
    'Synchronizing PV strings, DC battery buses, and utility AC feeds for automated charge/discharge priority scheduling.',
  'Backup power configuration':
    'Setting depth-of-discharge limits, charging currents, and sub-10ms UPS transfer thresholds for sensitive appliances.',
  'Single and multiple battery storage systems':
    'Single 5–16 kWh cabinets or parallel multi-module racks wired with equal-length copper DC cables and busbars.',
  'Complete hybrid system commissioning':
    'Testing grid-failure changeover, solar-only black-start recovery, and BMS state-of-charge telemetry.',
  'High voltage inverter installation':
    'Installing 3-phase HV inverters rated for 180V–800V DC battery buses with armored HV DC protection.',
  'High voltage lithium battery installation':
    'Stacking series-connected HV LiFePO4 modules in ventilated racks with dedicated high-voltage DC safety disconnects.',
  'Battery parallel configurations':
    'DIP-switch addressing, balanced positive/negative busbars, and master-slave rack synchronization across parallel banks.',
  'Battery control unit (BTU) integration':
    'Mounting and wiring the central BTU controller managing pre-charge, contactor protection, and high-voltage cell balancing.',
  'BMS and battery communication integration':
    'Shielded CAN / RS485 RJ45 pin-out wiring ensuring closed-loop charge voltage and current control from BMS to inverter.',
  'Complete HV battery commissioning':
    'Verifying BTU pre-charge sequence, HV insulation checks, parallel load sharing, and emergency trip testing.',
  'Automatic changeover installation':
    'Motorized 4-pole ATS switching seamlessly between solar/inverter, utility grid, and backup generator without manual intervention.',
  'Manual changeover systems':
    'Heavy-duty I-O-II interlocked cam switches allowing safe manual isolation and source selection.',
  'Automatic bypass systems':
    'Dedicated bypass switching that feeds building loads directly from grid power whenever inverter maintenance is required.',
  'Electrical source switching':
    'Clean mechanical and electrical interlocking that prevents cross-feeding between grid, generator, and inverter outputs.',
  'Backup power management':
    'Splitting heavy ACs/pumps from essential lighting/fridge circuits to preserve battery runtime during long outages.',
  'Inverter installation':
    'Level mechanical mounting, proper clearance for cooling airflow, and ferrule-terminated AC/DC wiring.',
  'Inverter programming':
    'Configuring country grid standards, TOU battery schedules, float/bulk voltages, and generator/smart-load port logic.',
  'Parameter configuration':
    'Tuning MPPT tracking, zero-export margins, SOC reserve floors, and grid-charge limits to match site tariffs.',
  'System commissioning':
    'Full polarity check, Voc string verification, breaker coordination check, and live solar-to-battery-to-load validation.',
  Troubleshooting:
    'Rapid diagnosis of DC isolation faults, ground-leakage trips, BMS comm losses, overload alarms, and CT wiring errors.',
  'Performance testing':
    'Comparing irradiance yield against string current, inverter temperature, and backup transfer response under load.',

  // About & Contact checklist points
  'Solar planning & electrical load design':
    'Detailed review of electricity bills, running/peak wattage, roof azimuth/shading, and phase balancing before hardware selection.',
  'On-grid, hybrid & zero-export systems':
    'Custom architecture matching your utility policy—whether exporting via green meter, storing energy in lithium banks, or blocking export.',
  'AC/DC protection, earthing & switchgear':
    'IEC-compliant MCB/MCCB coordination, rotary DC isolators, Type 1+2 SPDs, changeover/bypass, and <2Ω copper earthing pits.',
  'Inverter programming & commissioning':
    'Complete BMS handshake setup, CT export calibration, mobile app telemetry, and documented handover testing.',
  'Site load analysis & system capacity planning':
    'We evaluate your home or facility appliances, daytime vs. nighttime consumption, and motor startup loads to size the exact kW system.',
  'Inverter, lithium battery & HV storage sizing':
    'Matching GoodWe, Solis, Inverex Nitrox, or Itel inverters with correctly rated 48V or High-Voltage LiFePO4 battery banks.',
  'AC/DC breaker, SPD, CT zero-export & earthing integration':
    'Every SYNSOLARISE system includes pre-wired protection boxes, surge arresters, smart meter CTs, and dedicated copper grounding.',
  'Parameter programming, commissioning & technical support':
    'Hands-on inverter configuration, load transfer verification, and direct post-installation assistance from Ayub Masih.',
};

export function getPointDetailText(point: string, contextTitle?: string): string {
  const exact = EXACT_POINT_DETAILS[point];
  if (exact) return exact;

  const trimmedContext = contextTitle ? `${contextTitle}: ` : '';
  return `${trimmedContext}${point} — engineered, installed, and verified by SYNSOLARISE using IEC-compliant wiring, properly rated AC/DC protection, and live commissioning tests.`;
}

export type QuotationItemCategory =
  | 'Inverter & Battery'
  | 'Solar Panels & Frame'
  | 'Breakers & Protection'
  | 'Wires, Conduit & Hardware'
  | 'Installation & Logistics';

export interface QuotationLineItem {
  srNo: number;
  category: QuotationItemCategory;
  description: string;
  qty: number;
  unitPricePkr: number;
  totalPricePkr: number;
}

export interface ScannedQuotationPackage {
  id: string;
  quoteCode: string;
  date: string;
  validity: string;
  clientName: string;
  projectTitle: string;
  systemBadge: string;
  inverterSummary: string;
  batterySummary: string;
  panelsSummary: string;
  structureSummary: string;
  protectionSummary: string;
  itemizedTotalPkr: number;
  printedTotalPkr: number;
  totalInWords: string;
  packageHighlights: string[];
  terms: string[];
  items: QuotationLineItem[];
}

export interface InstallationGuideStep {
  stepNo: string;
  phase: string;
  synsolariseTitle: string;
  synsolariseDetail: string;
  itelZingTitle: string;
  itelZingDetail: string;
}

export const QUOTATION_ITEM_CATEGORIES: ('All' | QuotationItemCategory)[] = [
  'All',
  'Inverter & Battery',
  'Solar Panels & Frame',
  'Breakers & Protection',
  'Wires, Conduit & Hardware',
  'Installation & Logistics',
];

export const SCANNED_QUOTATION_PACKAGES: ScannedQuotationPackage[] = [
  {
    id: 'quote-itel-2-5kw-gmc',
    quoteCode: 'GMC-2026-1119-01',
    date: '19 November 2026',
    validity: '30 Days',
    clientName: 'Gawahi Medical Care',
    projectTitle: '2.5 kW Hybrid Solar Power Installation',
    systemBadge: '2.5 kW Itel Hybrid · 4 Panels',
    inverterSummary: 'Itel Single Phase Hybrid Inverter (5 Year Warranty)',
    batterySummary: 'Itel Lithium Battery 25V – 2.5 kW (6000 Cycle, 5 Years)',
    panelsSummary: '4 × Longi 645W Bifacial Solar Panels (2.58 kWp)',
    structureSummary: '4 × L2 Solar Panel Structure Frame',
    protectionSummary: '2× DC Breaker 32A, 7-Way Box, 63A 102 Box, Protection Device, AC SP 32+20',
    itemizedTotalPkr: 464200,
    printedTotalPkr: 2539000,
    totalInWords: 'Itemized Line Sum: Four Lakh Sixty-Four Thousand Two Hundred Rupees (Sheet Ref Total: Rs. 2,539,000)',
    packageHighlights: [
      'Itel Single Phase Hybrid Inverter (5 Years Warranty)',
      'Itel 25V – 2.5 kW Lithium Battery (6000 Cycle, 5 Years Warranty)',
      '4 × Longi 645W Bifacial Solar Panels + 4 × L2 Frame',
      'Complete AC/DC Breakers, 4mm/6mm Wiring, Labour & Delivery Included',
    ],
    terms: [
      'Prices are inclusive of standard installation.',
      'Payment terms: As agreed.',
      'Offer valid for 30 days from the date of quotation.',
      'Warranty as per manufacturer terms.',
    ],
    items: [
      {
        srNo: 1,
        category: 'Inverter & Battery',
        description: 'Itel Single Phase Hybrid Inverter (5 Year Warranty)',
        qty: 1,
        unitPricePkr: 120000,
        totalPricePkr: 120000,
      },
      {
        srNo: 2,
        category: 'Inverter & Battery',
        description: 'Itel Lithium Battery 25 V – 2.5 kW (6000 Cycle, 5 Years)',
        qty: 1,
        unitPricePkr: 120000,
        totalPricePkr: 120000,
      },
      {
        srNo: 3,
        category: 'Solar Panels & Frame',
        description: 'Longi 645 W Solar Panels (Bifacial)',
        qty: 4,
        unitPricePkr: 27000,
        totalPricePkr: 108000,
      },
      {
        srNo: 4,
        category: 'Solar Panels & Frame',
        description: 'Solar Panel Structure Frame (L2)',
        qty: 4,
        unitPricePkr: 2000,
        totalPricePkr: 8000,
      },
      {
        srNo: 5,
        category: 'Breakers & Protection',
        description: 'DC Breaker 32A',
        qty: 2,
        unitPricePkr: 12000,
        totalPricePkr: 24000,
      },
      {
        srNo: 6,
        category: 'Breakers & Protection',
        description: '7-Way Breaker Box',
        qty: 1,
        unitPricePkr: 2300,
        totalPricePkr: 2300,
      },
      {
        srNo: 7,
        category: 'Breakers & Protection',
        description: '63A 102 Box Panel Light',
        qty: 1,
        unitPricePkr: 2700,
        totalPricePkr: 2700,
      },
      {
        srNo: 8,
        category: 'Breakers & Protection',
        description: 'Protection Device',
        qty: 1,
        unitPricePkr: 2100,
        totalPricePkr: 2100,
      },
      {
        srNo: 9,
        category: 'Breakers & Protection',
        description: 'AC SP Breaker 32 + 20',
        qty: 1,
        unitPricePkr: 14000,
        totalPricePkr: 14000,
      },
      {
        srNo: 10,
        category: 'Wires, Conduit & Hardware',
        description: '4 mm AC Wire (Estimated)',
        qty: 1,
        unitPricePkr: 5600,
        totalPricePkr: 5600,
      },
      {
        srNo: 11,
        category: 'Wires, Conduit & Hardware',
        description: '6 mm DC Wire (Estimated)',
        qty: 1,
        unitPricePkr: 16000,
        totalPricePkr: 16000,
      },
      {
        srNo: 12,
        category: 'Wires, Conduit & Hardware',
        description: 'Industrial Channel + PVC Pipe Fitting',
        qty: 1,
        unitPricePkr: 7500,
        totalPricePkr: 7500,
      },
      {
        srNo: 13,
        category: 'Wires, Conduit & Hardware',
        description: 'Cable Tie + Electric Tape + Rawalpindi Cut Screw',
        qty: 1,
        unitPricePkr: 2000,
        totalPricePkr: 2000,
      },
      {
        srNo: 14,
        category: 'Installation & Logistics',
        description: 'Installation & Labour',
        qty: 1,
        unitPricePkr: 25000,
        totalPricePkr: 25000,
      },
      {
        srNo: 15,
        category: 'Installation & Logistics',
        description: 'Delivery / Transport',
        qty: 1,
        unitPricePkr: 7000,
        totalPricePkr: 7000,
      },
    ],
  },
  {
    id: 'quote-itel-6kw-10kwh',
    quoteCode: 'SYN-2026-6KW-02',
    date: 'November 2026',
    validity: '30 Days',
    clientName: 'Standard Residential 6 kW Package',
    projectTitle: '6 kW Complete Solar Power Solution (Itel IP65 + 10 kWh)',
    systemBadge: '6 kW Itel IP65 · 12 Panels',
    inverterSummary: '6 kW Itel IP65 Single Phase Hybrid Inverter',
    batterySummary: '51V 10 kW (10 kWh) Itel Lithium Battery',
    panelsSummary: '12 × 645W Longi X10 Bifacial Solar Panels (7.74 kWp)',
    structureSummary: '6 × L2 Solar Panel Frames (10–12 Panels Capacity)',
    protectionSummary: 'DC 32A, 14-Way Box, 2× 50A 102 Panel Light, 2× Protection Device, AC SP 63+32+20, Fire Breaker',
    itemizedTotalPkr: 1065350,
    printedTotalPkr: 1065350,
    totalInWords: 'Rupees Ten Lakh Sixty-Five Thousand Three Hundred Fifty Only',
    packageHighlights: [
      '6 kW Itel IP65 Single Phase Hybrid Inverter',
      '51V 10 kWh Itel Lithium Battery Bank',
      '12 × 645W Longi X10 Bifacial Solar Panels (7.74 kWp Array)',
      'Epoxy, Rawal Bolt, Lock Nut System, Fire Breaker & Full Commissioning',
    ],
    terms: [
      'Premium Quality Original Products with official brand warranty.',
      'Professional SYNSOLARISE Installation Team & neat conduit dressing.',
      'Delivery, Transport & Upload Labour included in total.',
    ],
    items: [
      {
        srNo: 1,
        category: 'Inverter & Battery',
        description: '6kW Itel IP65 Single Phase Hybrid Inverter',
        qty: 1,
        unitPricePkr: 188000,
        totalPricePkr: 188000,
      },
      {
        srNo: 2,
        category: 'Inverter & Battery',
        description: '51V 10kW Itel Lithium Battery',
        qty: 1,
        unitPricePkr: 415000,
        totalPricePkr: 415000,
      },
      {
        srNo: 3,
        category: 'Solar Panels & Frame',
        description: '645W Longi X10 Bifacial Solar Panels',
        qty: 12,
        unitPricePkr: 25800,
        totalPricePkr: 309600,
      },
      {
        srNo: 4,
        category: 'Solar Panels & Frame',
        description: '10 Solar Panels L2 Frame',
        qty: 6,
        unitPricePkr: 3200,
        totalPricePkr: 19200,
      },
      {
        srNo: 5,
        category: 'Breakers & Protection',
        description: 'DC Breaker 32A',
        qty: 2,
        unitPricePkr: 3200,
        totalPricePkr: 6400,
      },
      {
        srNo: 6,
        category: 'Breakers & Protection',
        description: 'Breaker Box 14 Way',
        qty: 1,
        unitPricePkr: 3600,
        totalPricePkr: 3600,
      },
      {
        srNo: 7,
        category: 'Breakers & Protection',
        description: '50A H 102 Box Panel Light',
        qty: 2,
        unitPricePkr: 3400,
        totalPricePkr: 6800,
      },
      {
        srNo: 8,
        category: 'Breakers & Protection',
        description: 'Protection Device',
        qty: 2,
        unitPricePkr: 2100,
        totalPricePkr: 4200,
      },
      {
        srNo: 9,
        category: 'Breakers & Protection',
        description: 'AC SP Breaker 63+32+20',
        qty: 1,
        unitPricePkr: 2400,
        totalPricePkr: 2400,
      },
      {
        srNo: 10,
        category: 'Wires, Conduit & Hardware',
        description: '4 mm AC Wire',
        qty: 1,
        unitPricePkr: 12000,
        totalPricePkr: 12000,
      },
      {
        srNo: 11,
        category: 'Wires, Conduit & Hardware',
        description: '6mm DC Wire',
        qty: 1,
        unitPricePkr: 27000,
        totalPricePkr: 27000,
      },
      {
        srNo: 12,
        category: 'Wires, Conduit & Hardware',
        description: 'Industrial Channel & PVC Pipe Fitting',
        qty: 1,
        unitPricePkr: 10500,
        totalPricePkr: 10500,
      },
      {
        srNo: 13,
        category: 'Wires, Conduit & Hardware',
        description: 'Lock Nut Bolt System',
        qty: 1,
        unitPricePkr: 2000,
        totalPricePkr: 2000,
      },
      {
        srNo: 14,
        category: 'Wires, Conduit & Hardware',
        description: 'Epoxy',
        qty: 1,
        unitPricePkr: 2000,
        totalPricePkr: 2000,
      },
      {
        srNo: 15,
        category: 'Wires, Conduit & Hardware',
        description: 'Rawal Bolt',
        qty: 1,
        unitPricePkr: 2400,
        totalPricePkr: 2400,
      },
      {
        srNo: 16,
        category: 'Wires, Conduit & Hardware',
        description: 'Cable Tie, Electric Tape & Rawal Cut Screw',
        qty: 1,
        unitPricePkr: 2300,
        totalPricePkr: 2300,
      },
      {
        srNo: 17,
        category: 'Breakers & Protection',
        description: 'Fire Breaker',
        qty: 1,
        unitPricePkr: 950,
        totalPricePkr: 950,
      },
      {
        srNo: 18,
        category: 'Installation & Logistics',
        description: 'Installation Charges',
        qty: 1,
        unitPricePkr: 38000,
        totalPricePkr: 38000,
      },
      {
        srNo: 19,
        category: 'Installation & Logistics',
        description: 'Delivery Transport Plus Upload Charges',
        qty: 1,
        unitPricePkr: 13000,
        totalPricePkr: 13000,
      },
    ],
  },
  {
    id: 'quote-itel-8kw-dha',
    quoteCode: 'DHA-2026-8KW-03',
    date: 'November 2026',
    validity: '30 Days',
    clientName: 'DHA – Majeed Uncle',
    projectTitle: '8 kW Itel Hybrid + 16 kWh Battery Solar Installation',
    systemBadge: '8 kW Itel + 16 kWh · DHA',
    inverterSummary: 'Itel 8 kW Single Phase Hybrid Inverter (5 Years Warranty)',
    batterySummary: 'Itel 16 kW (16 kWh) Battery (8000 Cycle, 5 Years Replacement)',
    panelsSummary: '10 × 645W LONGi Solar Panels (Bifacial, 25 Years Warranty)',
    structureSummary: 'Elevated Structure Fabrication (10 Panels) with Walkway + Ladder (with Colour)',
    protectionSummary: 'OPAS Original 50A 102+102 (×3), 4-Pol Protection (×2), 63A AC MCB (×3), 32A DC 2-Pol, Fire Breaker',
    itemizedTotalPkr: 1454200,
    printedTotalPkr: 1454200,
    totalInWords: 'Rupees Fourteen Lakh Fifty-Four Thousand Two Hundred Only',
    packageHighlights: [
      'Itel Hybrid Inverter – 8 kW Single Phase (5 Years Warranty)',
      'Itel Lithium Battery – 16 kWh (8000 Cycles, 5 Years Replacement)',
      '10 × LONGi 645W Bifacial Solar Panels (25 Years Warranty)',
      'Custom Structure Fabrication with Walkway + Ladder (Painted with Colour)',
      'Complete Installation, OPAS Switchgear, Fire Breakers & Commissioning',
    ],
    terms: [
      'Original branded hardware: 5-Year Inverter Warranty, 5-Year Battery Replacement, 25-Year Panel Warranty.',
      'Includes elevated fabricated walkway + painted ladder structure.',
      'Full transport, upload & commissioning by SYNSOLARISE Team.',
    ],
    items: [
      {
        srNo: 1,
        category: 'Inverter & Battery',
        description: 'Itel 8 kW Single Phase Hybrid Inverter (5 Years Warranty)',
        qty: 1,
        unitPricePkr: 200000,
        totalPricePkr: 200000,
      },
      {
        srNo: 2,
        category: 'Inverter & Battery',
        description: 'Itel 16 kW Battery (8000 Cycle, 5 Years Replacement)',
        qty: 1,
        unitPricePkr: 590000,
        totalPricePkr: 590000,
      },
      {
        srNo: 3,
        category: 'Solar Panels & Frame',
        description: '645W LONGi Solar Panels (Bifacial, 25 Years Warranty)',
        qty: 10,
        unitPricePkr: 27000,
        totalPricePkr: 270000,
      },
      {
        srNo: 4,
        category: 'Solar Panels & Frame',
        description: 'Solar Panel Structure Fabrication (10 Panels) with Walkway + Ladder with Colour',
        qty: 1,
        unitPricePkr: 216000,
        totalPricePkr: 216000,
      },
      {
        srNo: 5,
        category: 'Breakers & Protection',
        description: 'DC 2 Pol Breaker 32A',
        qty: 2,
        unitPricePkr: 3200,
        totalPricePkr: 6400,
      },
      {
        srNo: 6,
        category: 'Breakers & Protection',
        description: 'Breaker Box 7 Way',
        qty: 1,
        unitPricePkr: 2800,
        totalPricePkr: 2800,
      },
      {
        srNo: 7,
        category: 'Breakers & Protection',
        description: 'Breaker Box 14 Way',
        qty: 1,
        unitPricePkr: 3400,
        totalPricePkr: 3400,
      },
      {
        srNo: 8,
        category: 'Breakers & Protection',
        description: 'Brand Name OPAS Original – 50A 102+102 (2 Pol Box Panel Light)',
        qty: 3,
        unitPricePkr: 11000,
        totalPricePkr: 33000,
      },
      {
        srNo: 9,
        category: 'Breakers & Protection',
        description: 'Protection Device 4 Pol',
        qty: 2,
        unitPricePkr: 2200,
        totalPricePkr: 4400,
      },
      {
        srNo: 10,
        category: 'Breakers & Protection',
        description: 'AC MCB Breaker 63A',
        qty: 3,
        unitPricePkr: 2767,
        totalPricePkr: 8300,
      },
      {
        srNo: 11,
        category: 'Wires, Conduit & Hardware',
        description: '6 mm AC Wire (Single Core)',
        qty: 1,
        unitPricePkr: 16000,
        totalPricePkr: 16000,
      },
      {
        srNo: 12,
        category: 'Wires, Conduit & Hardware',
        description: '4 mm DC Wire (Double PVC)',
        qty: 1,
        unitPricePkr: 32000,
        totalPricePkr: 32000,
      },
      {
        srNo: 13,
        category: 'Breakers & Protection',
        description: 'Fire Breaker',
        qty: 2,
        unitPricePkr: 1200,
        totalPricePkr: 2400,
      },
      {
        srNo: 14,
        category: 'Wires, Conduit & Hardware',
        description: 'Industrial Channel / PVC Pipe Fitting',
        qty: 1,
        unitPricePkr: 9500,
        totalPricePkr: 9500,
      },
      {
        srNo: 15,
        category: 'Wires, Conduit & Hardware',
        description: 'Cable Tie, MC4, Electric Tape, Rawal Cut Screw',
        qty: 1,
        unitPricePkr: 3000,
        totalPricePkr: 3000,
      },
      {
        srNo: 16,
        category: 'Installation & Logistics',
        description: 'Installation Charges',
        qty: 1,
        unitPricePkr: 40000,
        totalPricePkr: 40000,
      },
      {
        srNo: 17,
        category: 'Installation & Logistics',
        description: 'Transport with Upload Charges',
        qty: 1,
        unitPricePkr: 17000,
        totalPricePkr: 17000,
      },
    ],
  },
  {
    id: 'quote-goodwe-15kw-gmc',
    quoteCode: 'GMC-2026-15KW-04',
    date: 'November 2026',
    validity: '30 Days',
    clientName: 'Gawahi Medical Care',
    projectTitle: '15 kW IP65 GoodWe 3-Phase Hybrid + 16 kWh Lithium ESS',
    systemBadge: '15 kW GoodWe 3P · 20 Panels',
    inverterSummary: '15 kW IP65 GoodWe 3-Phase Hybrid Inverter (10 Year Warranty)',
    batterySummary: '16 kW (16 kWh) IP65 GoodWe Lithium Battery (10 Year Warranty, 10,000 Life Cycles)',
    panelsSummary: '20 × 720W ICO Solar Panels (Bifacial · 14.4 kWp Array)',
    structureSummary: '20 × Solar Structure Frame (Red Oxide Coated with Colour)',
    protectionSummary: 'AC SPD 2-Pol 40k, AC MCB 63A (×2), DC 32A 2-Pol, Fire Ball (×2), Fire Breaker (×2), Hand Bore Earthing',
    itemizedTotalPkr: 2463800,
    printedTotalPkr: 2463800,
    totalInWords: 'Twenty-Four Lakh Sixty-Three Thousand Eight Hundred Rupees Only',
    packageHighlights: [
      '15 kW IP65 GoodWe 3-Phase Hybrid Inverter (10 Years Warranty)',
      '16 kWh IP65 GoodWe Lithium Battery (10 Years Warranty | 10,000 Life Cycles)',
      '20 × 720W ICO Bifacial Solar Panels + Red-Oxide Painted Structure',
      'Hand Bore Earthing, Fire Balls, Fire Breakers & 6mm 4-Core DC / CU AC Wiring',
    ],
    terms: [
      'Commercial-grade 10-year manufacturer warranty on GoodWe Inverter & IP65 Lithium Bank.',
      'Includes dedicated hand-bore earthing with 2.5mm earthing wire and fire safety balls.',
      'Complete delivery, upload labour & engineering commissioning included.',
    ],
    items: [
      {
        srNo: 1,
        category: 'Inverter & Battery',
        description: '15kW IP65 Goodwe 3 Phase Hybrid Inverter (10 Year Warranty)',
        qty: 1,
        unitPricePkr: 570000,
        totalPricePkr: 570000,
      },
      {
        srNo: 2,
        category: 'Inverter & Battery',
        description: '16kW IP65 Goodwe Lithium Battery (10 Year Warranty, 10000 Life Cycle)',
        qty: 1,
        unitPricePkr: 670000,
        totalPricePkr: 670000,
      },
      {
        srNo: 3,
        category: 'Solar Panels & Frame',
        description: '720W ICO Solar Panels (Bifacial)',
        qty: 20,
        unitPricePkr: 30240,
        totalPricePkr: 604800,
      },
      {
        srNo: 4,
        category: 'Solar Panels & Frame',
        description: 'Solar Structure Frame Red Oxide with Colour',
        qty: 20,
        unitPricePkr: 13500,
        totalPricePkr: 270000,
      },
      {
        srNo: 5,
        category: 'Breakers & Protection',
        description: 'DC 2 Pol Breaker (32A)',
        qty: 2,
        unitPricePkr: 2700,
        totalPricePkr: 5400,
      },
      {
        srNo: 6,
        category: 'Breakers & Protection',
        description: 'Breaker Box 7 Way',
        qty: 1,
        unitPricePkr: 2600,
        totalPricePkr: 2600,
      },
      {
        srNo: 7,
        category: 'Breakers & Protection',
        description: 'Breaker Box 14 Way',
        qty: 2,
        unitPricePkr: 3400,
        totalPricePkr: 6800,
      },
      {
        srNo: 8,
        category: 'Breakers & Protection',
        description: '102+102 (2 Pol Box Panel Light)',
        qty: 2,
        unitPricePkr: 13500,
        totalPricePkr: 27000,
      },
      {
        srNo: 9,
        category: 'Breakers & Protection',
        description: 'Protection Device',
        qty: 1,
        unitPricePkr: 8500,
        totalPricePkr: 8500,
      },
      {
        srNo: 10,
        category: 'Breakers & Protection',
        description: 'AC SPD 2 Pol 40k',
        qty: 1,
        unitPricePkr: 9500,
        totalPricePkr: 9500,
      },
      {
        srNo: 11,
        category: 'Breakers & Protection',
        description: 'AC MCB Breaker 63A',
        qty: 2,
        unitPricePkr: 6000,
        totalPricePkr: 12000,
      },
      {
        srNo: 12,
        category: 'Wires, Conduit & Hardware',
        description: '6 mm AC CU Full Gauge Wire (Single Core)',
        qty: 1,
        unitPricePkr: 30000,
        totalPricePkr: 30000,
      },
      {
        srNo: 13,
        category: 'Wires, Conduit & Hardware',
        description: '6 mm DC Wire (4 Core)',
        qty: 1,
        unitPricePkr: 70000,
        totalPricePkr: 70000,
      },
      {
        srNo: 14,
        category: 'Wires, Conduit & Hardware',
        description: '2.5 mm Earthing Wire',
        qty: 1,
        unitPricePkr: 12000,
        totalPricePkr: 12000,
      },
      {
        srNo: 15,
        category: 'Breakers & Protection',
        description: 'Fire Ball (Fire Bol)',
        qty: 2,
        unitPricePkr: 2500,
        totalPricePkr: 5000,
      },
      {
        srNo: 16,
        category: 'Breakers & Protection',
        description: 'Fire Breaker',
        qty: 2,
        unitPricePkr: 1000,
        totalPricePkr: 2000,
      },
      {
        srNo: 17,
        category: 'Wires, Conduit & Hardware',
        description: 'Hand Bore Earthing with Material',
        qty: 1,
        unitPricePkr: 40000,
        totalPricePkr: 40000,
      },
      {
        srNo: 18,
        category: 'Wires, Conduit & Hardware',
        description: '60×60 Industrial Channel',
        qty: 2,
        unitPricePkr: 1900,
        totalPricePkr: 3800,
      },
      {
        srNo: 19,
        category: 'Wires, Conduit & Hardware',
        description: 'PVC Pipe Fitting Elbow Socket T 45 Degree + C Lip (0.5+0.75+1 Inch)',
        qty: 1,
        unitPricePkr: 15000,
        totalPricePkr: 15000,
      },
      {
        srNo: 20,
        category: 'Wires, Conduit & Hardware',
        description: 'Flexible Pipe (0.5+0.75+1 Inch)',
        qty: 1,
        unitPricePkr: 1000,
        totalPricePkr: 1000,
      },
      {
        srNo: 21,
        category: 'Wires, Conduit & Hardware',
        description: 'MC4 Connector',
        qty: 4,
        unitPricePkr: 150,
        totalPricePkr: 600,
      },
      {
        srNo: 22,
        category: 'Wires, Conduit & Hardware',
        description: 'Cable Tie (8 Inch)',
        qty: 1,
        unitPricePkr: 450,
        totalPricePkr: 450,
      },
      {
        srNo: 23,
        category: 'Wires, Conduit & Hardware',
        description: 'Cable Tie (18 Inch)',
        qty: 1,
        unitPricePkr: 1600,
        totalPricePkr: 1600,
      },
      {
        srNo: 24,
        category: 'Wires, Conduit & Hardware',
        description: 'Electric Tape (5 Color – Red, Black, Yellow, Green, Blue)',
        qty: 1,
        unitPricePkr: 250,
        totalPricePkr: 250,
      },
      {
        srNo: 25,
        category: 'Wires, Conduit & Hardware',
        description: 'Rawal Plug Cut Screw',
        qty: 1,
        unitPricePkr: 500,
        totalPricePkr: 500,
      },
      {
        srNo: 26,
        category: 'Installation & Logistics',
        description: 'Saif Ali Delivery Transport Charges',
        qty: 1,
        unitPricePkr: 15000,
        totalPricePkr: 15000,
      },
      {
        srNo: 27,
        category: 'Installation & Logistics',
        description: 'Upload Labour Charges',
        qty: 1,
        unitPricePkr: 30000,
        totalPricePkr: 30000,
      },
      {
        srNo: 28,
        category: 'Installation & Logistics',
        description: 'Installation Charges',
        qty: 1,
        unitPricePkr: 50000,
        totalPricePkr: 50000,
      },
    ],
  },
];

export const INSTALLATION_GUIDE_STEPS: InstallationGuideStep[] = [
  {
    stepNo: '01',
    phase: 'Unboxing & Hardware Inspection',
    synsolariseTitle: 'Inverter Unboxing',
    synsolariseDetail: 'Inspect hybrid inverter chassis, wall-mount bracket, user manual & terminal seals on site.',
    itelZingTitle: 'Itel Inverter Unboxing',
    itelZingDetail: 'Unpack Itel IP65 hybrid inverter with smart display and confirm serial warranty seal.',
  },
  {
    stepNo: '02',
    phase: 'Rooftop Structure & PV Array',
    synsolariseTitle: 'Panel Fitting',
    synsolariseDetail: 'Mount bifacial solar panels on L2 / galvanized structure and fasten stainless clamps cleanly.',
    itelZingTitle: 'Solar Panel Fitting (Full PPE)',
    itelZingDetail: 'Safety-harnessed rooftop crew aligns array angle, torques mid/end clamps & connects MC4 strings.',
  },
  {
    stepNo: '03',
    phase: 'Lithium Storage Inspection',
    synsolariseTitle: 'Battery Unboxing',
    synsolariseDetail: 'Unbox lithium battery pack, verify terminal polarity and front SOC LED indicator array.',
    itelZingTitle: 'iTel / Pylontech Battery Unboxing',
    itelZingDetail: 'Inspect 51.2V LiFePO4 module casing, BMS communication port & state-of-charge LED strip.',
  },
  {
    stepNo: '04',
    phase: 'Battery Wall Mount & DC Link',
    synsolariseTitle: 'Battery Fitting',
    synsolariseDetail: 'Anchor lithium battery directly below inverter and run color-coded positive/negative DC cables.',
    itelZingTitle: 'iTel / Pylontech Battery Fitting',
    itelZingDetail: 'Two-technician wall or floor anchor mount with armored PVC conduit routing into the hybrid inverter DC bus.',
  },
  {
    stepNo: '05',
    phase: 'Protection DB, Wiring & Testing',
    synsolariseTitle: 'Final Step – Wiring & Testing',
    synsolariseDetail: 'Terminate AC/DC MCBs, SPD & changeover box; verify voltage, current & BMS communication via multimeter.',
    itelZingTitle: 'Complete Wiring & Setup',
    itelZingDetail: 'Configure DB breakers, run BMS handshake check & log commissioning test checklist on site.',
  },
  {
    stepNo: '06',
    phase: 'Final Handover & Performance Check',
    synsolariseTitle: 'Final Look',
    synsolariseDetail: 'Handover verified rooftop & inverter room delivering Efficient System, Long Life & Maximum Savings.',
    itelZingTitle: 'Final Look · Clean Energy Ready',
    itelZingDetail: 'Completed neat conduit wall layout + rooftop PV array commissioned and Ready for Clean Energy.',
  },
];

export type WorkVideoCategory =
  | 'All'
  | 'Hybrid & BMS Sync'
  | 'Commercial & Zero Export'
  | 'Structures & Panels'
  | 'Commissioning & Fault Fixes';

export interface WorkVideoItem {
  id: string;
  youtubeId: string;
  title: string;
  category: Exclude<WorkVideoCategory, 'All'>;
  systemHighlight: string;
  description: string;
  isUserAdded?: boolean;
}

export const WORK_VIDEO_CATEGORIES: WorkVideoCategory[] = [
  'All',
  'Hybrid & BMS Sync',
  'Commercial & Zero Export',
  'Structures & Panels',
  'Commissioning & Fault Fixes',
];

export const SYNSOLARISE_WORK_VIDEOS: WorkVideoItem[] = [
  {
    id: 'yt-itel-bms-comm',
    youtubeId: 'UBRjzF6w0fM',
    title: 'Itel Hybrid Inverter & Itel Lithium Battery BMS Communication',
    category: 'Hybrid & BMS Sync',
    systemHighlight: 'Itel Hybrid · 51.2V LiFePO4 CAN/RS485',
    description:
      'Step-by-step communication cable wiring and BMS parameter pairing between an Itel hybrid inverter and Itel lithium storage bank.',
  },
  {
    id: 'yt-nitrox-8kw-complete',
    youtubeId: 'Ajbx45NSIWw',
    title: 'Inverex Nitrox 8 kW Hybrid Complete Installation & Protection Box',
    category: 'Hybrid & BMS Sync',
    systemHighlight: '8 kW Nitrox Hybrid · 585W Jinko · AC/DC DB',
    description:
      'Full residential hybrid deployment featuring Inverex Nitrox 8 kW inverter, Jinko 585W panels, and complete AC/DC surge & breaker protection.',
  },
  {
    id: 'yt-nitrox-8kw-elevated',
    youtubeId: 'dmZ9Sm9Dct0',
    title: 'Elevated Solar Rooftop Structure with Nitrox 8 kW Hybrid System',
    category: 'Structures & Panels',
    systemHighlight: 'Elevated Structure · Nitrox 8 kW Hybrid',
    description:
      'Custom-fabricated elevated rooftop mounting structure paired with an 8 kW hybrid inverter setup for shaded-free airflow and usable terrace space.',
  },
  {
    id: 'yt-askari-28-panels-l3',
    youtubeId: 'Y09ZOjHIhTo',
    title: 'Askari Sector H · 28 Jinko Panels Fitted on L3 Elevated Structure',
    category: 'Structures & Panels',
    systemHighlight: '28 × Jinko 585W · L3 Order Frame',
    description:
      'On-site structural assembly showing 28 Jinko bifacial solar panels aligned and anchored cleanly on custom L3 elevated steel frames.',
  },
  {
    id: 'yt-solis-30-panels',
    youtubeId: '-nbZj2caW3c',
    title: 'Solis 6–8 kW Hybrid System with 30 × 585W Jinko Panels',
    category: 'Structures & Panels',
    systemHighlight: 'Solis 6–8 kW Hybrid · 30 × 585W Jinko',
    description:
      'Multi-string rooftop solar array installation paired with Solis hybrid inverters engineered for high daytime yield.',
  },
  {
    id: 'yt-solis-deye-soc-fix',
    youtubeId: '1g-DAKw6_mY',
    title: 'Solis Hybrid + Deye/Inverex Lithium Battery SOC Fault Fix',
    category: 'Commissioning & Fault Fixes',
    systemHighlight: 'Solis S6 · Lithium BMS SOC Calibration',
    description:
      'Live field troubleshooting resolving lithium battery SOC mismatch and BMS alarm states between Solis inverters and 48V LiFePO4 packs.',
  },
  {
    id: 'yt-solis-12kw-byd-veyron',
    youtubeId: '8BlW1wr3JVw',
    title: 'Solis S6 12 kW Hybrid + BYD Lithium & Parallel Veyron 3.2 Setup',
    category: 'Hybrid & BMS Sync',
    systemHighlight: 'Solis S6 12 kW · BYD Lithium + Veyron 3.2 Parallel',
    description:
      'Multi-bank hybrid and parallel inverter integration showing live load balancing across Solis S6 12 kW and lithium storage.',
  },
  {
    id: 'yt-solax-itel-bms',
    youtubeId: 'PLWCsN_sKo8',
    title: 'SolaX Hybrid Inverter + Itel Lithium Battery BMS Li-Ion Setting',
    category: 'Commissioning & Fault Fixes',
    systemHighlight: 'SolaX Hybrid · Itel Li-Ion BMS Settings',
    description:
      'Parameter walkthrough covering SolaX hybrid menu settings to establish verified Li-Ion BMS communication with Itel lithium packs.',
  },
  {
    id: 'yt-nitrox-3phase-briefing',
    youtubeId: 'QrwSj4nQA4s',
    title: 'Nitrox Three-Phase Hybrid Installation & Commissioning Briefing',
    category: 'Commercial & Zero Export',
    systemHighlight: 'Nitrox 3-Phase Hybrid · Site Briefing',
    description:
      'Engineering site briefing covering wiring checks, phase balancing, and safety clearances on three-phase Nitrox hybrid systems.',
  },
];





