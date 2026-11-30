import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Maximize2,
  MessageCircle,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { COMPANY_INFO, UPLOADED_MEDIA } from '../data/synsolariseData';
import { CompactTouchLine } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { SectionHeadline } from './SectionHeadline';

export type SitePhotoCategory =
  | 'Rooftop Panels'
  | 'Inverter & Battery Wall'
  | 'AC/DC Protection DB'
  | 'Commercial / 3-Phase'
  | 'Completed Site';

export interface UploadedSitePhoto {
  id: string;
  title: string;
  location: string;
  systemCapacity: string;
  category: SitePhotoCategory;
  notes: string;
  imageDataUrl: string;
  uploadedAt: string;
  isUserUpload: boolean;
}

interface StagedPhotoFile {
  id: string;
  fileName: string;
  dataUrl: string;
}

interface SitePictureUploadSectionProps {
  onRequestSimilarSite?: (summary: string) => void;
  highlightUploadSignal?: number;
}

const SITE_PHOTOS_STORAGE_KEY = 'synsolarise_uploaded_site_photos_v1';
const UPLOAD_UNLOCK_SESSION_KEY = 'synsolarise_gallery_upload_unlocked_v1';

const PHOTO_CATEGORIES: ('All' | SitePhotoCategory)[] = [
  'All',
  'Rooftop Panels',
  'Inverter & Battery Wall',
  'AC/DC Protection DB',
  'Commercial / 3-Phase',
  'Completed Site',
];

const ARCHIVE_SITE_PHOTOS: UploadedSitePhoto[] = [
  {
    id: 'archive-goodwe-triple-afo',
    title: 'GoodWe Hybrid & Triple GoodWe Battery Wall + Twin AFO Fire Balls',
    location: 'Completed Site · Karachi',
    systemCapacity: '15 kW Hybrid + 3× GoodWe Lithium',
    category: 'Inverter & Battery Wall',
    notes:
      'Backlit recessed electrical wall housing GoodWe inverter, three parallel GoodWe floor-standing batteries, twin AFO thermal fire balls, and digital protection DBs.',
    imageDataUrl: UPLOADED_MEDIA.goodweTripleBatteryShowcase,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-goodwe-dual-active',
    title: 'GoodWe Hybrid & Twin Active GoodWe Lithium Banks + SM Switchgear',
    location: 'Completed Site · Karachi',
    systemCapacity: 'Dual Active GoodWe Towers + AFO Fire Ball',
    category: 'Inverter & Battery Wall',
    notes:
      'Grooved architectural feature wall with live GoodWe lithium status rings, rotary selector switch, AFO auto fire ball, and SM AC/DC protection board.',
    imageDataUrl: UPLOADED_MEDIA.goodweDualActiveWall,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-zing-10kw-wall',
    title: 'Zing IP66 10 kW Hybrid & 51.2V 314Ah (16 kWh) LiFePO4 Wall',
    location: 'Residential Site · Karachi',
    systemCapacity: '10 kW Zing IP66 + 16 kWh LiFePO4',
    category: 'Inverter & Battery Wall',
    notes:
      'Wall-mounted ZING-SP66-10KW paired with Zing 16 kWh lithium tower, Clopal protection DB showing 228V live telemetry, and rotary bypass switch.',
    imageDataUrl: UPLOADED_MEDIA.zing10kwCompleteWall,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-solis-pylontech-hv',
    title: 'Dual Solis HV Inverters, GI Cable Tray & 11-Module Pylontech ESS',
    location: 'Commercial Site · Karachi',
    systemCapacity: '100 kW Dual HV + 11 Pylontech SC1000',
    category: 'Commercial / 3-Phase',
    notes:
      'Heavy-duty galvanized cable ducting, lockable switchgear enclosure, and 11-module Pylontech HV rack commissioned by SYNSOLARISE engineers.',
    imageDataUrl: UPLOADED_MEDIA.solisPylontechCompletedRoom,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-team-commissioning-karachi',
    title: 'SYNSOLARISE Engineers Commissioning Dual Solis HV & Pylontech Rack',
    location: 'Commercial Site · Karachi',
    systemCapacity: 'Dual Solis HV · Live Load Testing',
    category: 'Commercial / 3-Phase',
    notes:
      'SYNSOLARISE field team calibrating parallel Solis high-voltage inverters, AC/DC breakers, and SC1000 Pylontech BMS communication.',
    imageDataUrl: UPLOADED_MEDIA.teamDualSolisCommissioning,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-solis-zing-wiring',
    title: 'Solis Hybrid + Zing 16 kWh & Dual 406V/229V Protection DB Wiring',
    location: 'Field Installation · Karachi',
    systemCapacity: 'Solis 3-Phase + Zing 16 kWh LiFePO4',
    category: 'AC/DC Protection DB',
    notes:
      'Live field termination of Solis inverter terminals, heavy orange DC battery leads, CHNT breaker box, and three-phase digital volt/amp meters.',
    imageDataUrl: UPLOADED_MEDIA.solisZingWiringInProgress,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-elevated-canopy-karachi',
    title: 'Elevated Bifacial Rooftop Canopy & H-Beam Steel Framing',
    location: 'Rooftop Site · Karachi',
    systemCapacity: '30 kW Elevated Bifacial Structure',
    category: 'Rooftop Panels',
    notes:
      'High-clearance painted steel canopy columns anchored into concrete terrace pads with overhead perforated cable trays and clean PV string dressing.',
    imageDataUrl: UPLOADED_MEDIA.rooftopElevatedCanopyUnderside,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-onsite-team',
    title: 'IP66 6.6 kW Hybrid Inverter, DB & 10 kWh Lithium Wall',
    location: 'Residential Site · Karachi',
    systemCapacity: '6.6 kW Hybrid + 10 kWh LiFePO4',
    category: 'Inverter & Battery Wall',
    notes:
      'SYNSOLARISE engineering team beside completed wall-mounted IP66 inverter, pre-wired AC/DC protection board, and lithium battery bank.',
    imageDataUrl: UPLOADED_MEDIA.onsiteInverterTeam,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-site-completed',
    title: '12-Panel Galvanized L2 Rooftop & Complete Hybrid Handover',
    location: 'Completed Residential Site',
    systemCapacity: '6.6 kW · 12 Solar Panels (L2 Frame)',
    category: 'Completed Site',
    notes:
      'Completed rooftop solar array on elevated L2 structure paired with IP66 hybrid inverter and 10 kW lithium storage.',
    imageDataUrl: UPLOADED_MEDIA.siteCompletedPoster,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
  {
    id: 'archive-step-by-step',
    title: '6-Step Standard Field Execution & Testing Sequence',
    location: 'SYNSOLARISE Installation Standard',
    systemCapacity: 'Residential & Commercial Workflow',
    category: 'AC/DC Protection DB',
    notes:
      'Step-by-step field documentation from inverter & battery unboxing through panel fitting, conduit wiring, multimeter testing, and final handover.',
    imageDataUrl: UPLOADED_MEDIA.stepByStepPoster,
    uploadedAt: 'SYNSOLARISE Archive',
    isUserUpload: false,
  },
];

function stampSynsolariseWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  ctx.save();

  // 1. Subtle diagonal SYNSOLARISE watermark grid across uploaded photo
  const fontSize = Math.max(22, Math.round(width * 0.042));
  ctx.font = `700 ${fontSize}px Outfit, Arial, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.strokeStyle = 'rgba(11, 31, 58, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.translate(width / 2, height / 2);
  ctx.rotate((-24 * Math.PI) / 180);
  const stepX = Math.max(280, Math.round(width * 0.42));
  const stepY = Math.max(150, Math.round(height * 0.34));
  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      ctx.strokeText('SYNSOLARISE', x, y);
      ctx.fillText('SYNSOLARISE', x, y);
    }
  }
  ctx.restore();

  // 2. Crisp bottom-right SYNSOLARISE Sun + Solar Grid Brand Emblem & Seal
  ctx.save();
  const scale = Math.max(0.75, Math.min(1.25, width / 960));
  const badgeW = Math.round(238 * scale);
  const badgeH = Math.round(52 * scale);
  const margin = Math.round(16 * scale);
  const bx = Math.max(8, width - badgeW - margin);
  const by = Math.max(8, height - badgeH - margin);

  // Dark slate rounded badge frame
  ctx.fillStyle = 'rgba(11, 31, 58, 0.86)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, badgeW, badgeH, 10 * scale);
  ctx.fill();
  ctx.stroke();

  // Vector sun & solar grid logo icon inside badge
  const iconCx = bx + Math.round(26 * scale);
  const iconCy = by + Math.round(26 * scale);
  const r = Math.round(14 * scale);

  // Sun semi-orb
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(iconCx, iconCy - 3 * scale, 7 * scale, Math.PI, 0);
  ctx.fill();

  // Blue solar panel trapezium
  ctx.fillStyle = '#0284C7';
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 1.2 * scale;
  ctx.beginPath();
  ctx.moveTo(iconCx - r * 0.9, iconCy - 1 * scale);
  ctx.lineTo(iconCx + r * 0.9, iconCy - 1 * scale);
  ctx.lineTo(iconCx + r * 1.05, iconCy + r * 0.65);
  ctx.lineTo(iconCx - r * 1.05, iconCy + r * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp grid lines on mini solar panel
  ctx.beginPath();
  ctx.moveTo(iconCx, iconCy - 1 * scale);
  ctx.lineTo(iconCx, iconCy + r * 0.65);
  ctx.moveTo(iconCx - r * 0.95, iconCy + r * 0.3);
  ctx.lineTo(iconCx + r * 0.95, iconCy + r * 0.3);
  ctx.stroke();

  // Badge typography
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(16 * scale)}px Outfit, Arial, sans-serif`;
  ctx.fillText('SYNSOLARISE', bx + Math.round(48 * scale), by + Math.round(25 * scale));

  ctx.fillStyle = '#34D399';
  ctx.font = `700 ${Math.round(9.5 * scale)}px "IBM Plex Mono", monospace`;
  ctx.fillText('VERIFIED SITE PHOTO', bx + Math.round(48 * scale), by + Math.round(40 * scale));
  ctx.restore();
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        stampSynsolariseWatermark(ctx, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function SitePictureUploadSection({
  onRequestSimilarSite,
  highlightUploadSignal = 0,
}: SitePictureUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadFormRef = useRef<HTMLFormElement | null>(null);

  const [userPhotos, setUserPhotos] = useState<UploadedSitePhoto[]>(() => {
    try {
      const raw = window.localStorage.getItem(SITE_PHOTOS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as UploadedSitePhoto[]) : [];
    } catch {
      return [];
    }
  });

  const [stagedFiles, setStagedFiles] = useState<StagedPhotoFile[]>([]);
  const [siteTitle, setSiteTitle] = useState('');
  const [location, setLocation] = useState('');
  const [systemCapacity, setSystemCapacity] = useState('');
  const [category, setCategory] = useState<SitePhotoCategory>('Completed Site');
  const [notes, setNotes] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadHighlight, setUploadHighlight] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const [activeFilter, setActiveFilter] = useState<'All' | SitePhotoCategory>('All');
  const [inspectedPhoto, setInspectedPhoto] = useState<UploadedSitePhoto | null>(null);

  const [isUploadUnlocked, setIsUploadUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(UPLOAD_UNLOCK_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');

  useEffect(() => {
    if (highlightUploadSignal <= 0) return;
    setUploadHighlight(true);
    const timer = window.setTimeout(() => {
      setUploadHighlight(false);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [highlightUploadSignal]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SITE_PHOTOS_STORAGE_KEY, JSON.stringify(userPhotos));
    } catch {
      setUploadError(
        'Browser storage limit reached for additional photos. Older site photos remain visible—remove unused uploads to save more.'
      );
    }
  }, [userPhotos]);

  const allPhotos = useMemo(
    () => [...userPhotos, ...ARCHIVE_SITE_PHOTOS],
    [userPhotos]
  );

  const visiblePhotos = useMemo(() => {
    if (activeFilter === 'All') return allPhotos;
    return allPhotos.filter((photo) => photo.category === activeFilter);
  }, [allPhotos, activeFilter]);

  const handleUnlockUpload = (e: FormEvent) => {
    e.preventDefault();
    const normalized = passcodeInput.replace(/[\s-]/g, '').trim();
    if (!normalized) {
      setPasscodeError('Please enter your authorized mobile number to unlock gallery uploads.');
      return;
    }
    if (normalized !== COMPANY_INFO.phoneDisplay2) {
      setPasscodeError(
        'Incorrect mobile number. Enter the authorized SYNSOLARISE mobile number to unlock uploads.'
      );
      return;
    }
    setPasscodeError('');
    setPasscodeInput('');
    setIsUploadUnlocked(true);
    try {
      window.sessionStorage.setItem(UPLOAD_UNLOCK_SESSION_KEY, 'true');
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const handleLockUpload = () => {
    setIsUploadUnlocked(false);
    setStagedFiles([]);
    setPasscodeInput('');
    setPasscodeError('');
    setUploadError('');
    setUploadSuccess('');
    try {
      window.sessionStorage.removeItem(UPLOAD_UNLOCK_SESSION_KEY);
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!isUploadUnlocked || !fileList || fileList.length === 0) return;
    setUploadError('');
    setUploadSuccess('');
    setIsProcessing(true);

    const imageFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith('image/')
    );

    if (imageFiles.length === 0) {
      setUploadError('Please select valid image files (JPG, PNG, or WEBP).');
      setIsProcessing(false);
      return;
    }

    try {
      const compressed = await Promise.all(
        imageFiles.slice(0, 8).map(async (file, idx) => ({
          id: `staged-${Date.now()}-${idx}`,
          fileName: file.name,
          dataUrl: await compressImageFileToDataUrl(file),
        }))
      );
      setStagedFiles((prev) => [...prev, ...compressed]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to process selected image.'
      );
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFilesSelected(e.target.files);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFilesSelected(e.dataTransfer.files);
  };

  const handlePublishPhotos = (e: FormEvent) => {
    e.preventDefault();
    if (!isUploadUnlocked) return;
    setUploadError('');
    setUploadSuccess('');

    if (stagedFiles.length === 0) {
      setUploadError('Select or drop at least one installation photo first.');
      return;
    }

    const nowLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const cleanTitle = siteTitle.trim() || 'SYNSOLARISE Field Installation';
    const cleanLocation = location.trim() || 'Pakistan Site';
    const cleanCapacity = systemCapacity.trim() || 'Hybrid Solar System';
    const cleanNotes =
      notes.trim() ||
      'Uploaded site photo showing SYNSOLARISE solar mounting, inverter commissioning, or electrical protection setup.';

    const newEntries: UploadedSitePhoto[] = stagedFiles.map((file, idx) => ({
      id: `site-photo-${Date.now()}-${idx}`,
      title:
        stagedFiles.length > 1 ? `${cleanTitle} (${idx + 1})` : cleanTitle,
      location: cleanLocation,
      systemCapacity: cleanCapacity,
      category,
      notes: cleanNotes,
      imageDataUrl: file.dataUrl,
      uploadedAt: `Uploaded ${nowLabel}`,
      isUserUpload: true,
    }));

    setUserPhotos((prev) => [...newEntries, ...prev]);
    setStagedFiles([]);
    setSiteTitle('');
    setLocation('');
    setSystemCapacity('');
    setNotes('');
    setActiveFilter('All');
    setUploadSuccess(
      `${newEntries.length} site photo${newEntries.length > 1 ? 's' : ''} published to the SYNSOLARISE installation gallery.`
    );
  };

  const handleRemoveUserPhoto = (id: string) => {
    if (!isUploadUnlocked) return;
    setUserPhotos((prev) => prev.filter((item) => item.id !== id));
    if (inspectedPhoto?.id === id) {
      setInspectedPhoto(null);
    }
  };

  const buildPhotoWhatsappHref = (photo: UploadedSitePhoto) => {
    const text = [
      `Assalam-o-Alaikum SYNSOLARISE,`,
      `I am inquiring regarding this site installation picture:`,
      `- Site: ${photo.title}`,
      `- Location: ${photo.location}`,
      `- System: ${photo.systemCapacity}`,
      `Please share pricing for a similar installation.`,
    ].join('\n');
    return `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section
      id="site-photo-upload"
      className="bg-slate-50 dark:bg-[#071426] border-b border-slate-200 dark:border-sky-400/20 py-14 lg:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-sky-400/20">
          <div className="max-w-3xl">
            <SectionHeadline kicker="SYNSOLARISE Field Photo Uploader">
              Upload &amp; showcase{' '}
              <span className="text-emerald-700 dark:text-emerald-400">
                SYNSOLARISE installation
              </span>{' '}
              site pictures.
            </SectionHeadline>
            <CompactTouchLine
              text="Add real rooftop solar arrays, inverter & lithium battery walls, L2 elevated structures, and AC/DC distribution box photos directly from phone or computer."
              tone="emerald"
              className="mt-3"
            />
          </div>
          <div className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            {userPhotos.length} Uploaded · {ARCHIVE_SITE_PHOTOS.length} Field Archive
          </div>
        </div>

        {/* Upload Workspace Card (Password Protected by Authorized Mobile Number) */}
        {!isUploadUnlocked ? (
          <form
            id="synsolarise-site-photo-unlock-form"
            onSubmit={handleUnlockUpload}
            className={`card-surface-gradient border rounded-xl p-5 sm:p-7 transition-all duration-300 ${
              uploadHighlight
                ? 'border-amber-500 dark:border-amber-400 ring-4 ring-amber-500/20 shadow-lg'
                : 'border-slate-200 dark:border-sky-400/25 border-t-2 border-t-[#091E42] dark:border-t-sky-400'
            }`}
          >
            <div className="max-w-xl mx-auto text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-[#091E42]/10 dark:bg-sky-400/15 border border-[#091E42]/20 dark:border-sky-400/35 text-[#091E42] dark:text-sky-300 flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>

              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
                  Authorized Access Required
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#091E42] dark:text-white mt-1">
                  Enter Mobile Number to Unlock Gallery Uploads
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Uploading or removing site installation pictures is restricted to SYNSOLARISE management. Enter the authorized mobile number passcode below to continue.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <div className="relative flex-1">
                  <label htmlFor="gallery-upload-passcode" className="sr-only">
                    Authorized mobile number passcode
                  </label>
                  <KeyRound
                    className="w-4 h-4 text-slate-400 dark:text-sky-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="gallery-upload-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="off"
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      if (passcodeError) setPasscodeError('');
                    }}
                    placeholder="Enter authorized mobile number"
                    className="w-full pl-10 pr-10 py-2.5 min-h-[44px] text-sm font-mono bg-white dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-full text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052CC] dark:focus:ring-sky-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#091E42] dark:hover:text-white cursor-pointer"
                  >
                    {showPasscode ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  className="btn-cobalt-glow inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Unlock Upload</span>
                </button>
              </div>

              {passcodeError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-500/30 rounded-lg px-3.5 py-2 text-left"
                >
                  {passcodeError}
                </p>
              )}
            </div>
          </form>
        ) : (
          <form
            id="synsolarise-site-photo-upload-form"
            ref={uploadFormRef}
            onSubmit={handlePublishPhotos}
            className={`card-surface-gradient border rounded-xl p-5 sm:p-6 space-y-5 transition-all duration-300 ${
              uploadHighlight
                ? 'border-emerald-600 dark:border-emerald-400 ring-4 ring-emerald-500/20 shadow-lg'
                : 'border-slate-200 dark:border-sky-400/25 border-t-2 border-t-emerald-700 dark:border-t-emerald-400'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-sky-400/20">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Authorized Upload Access Active</span>
              </div>
              <button
                type="button"
                onClick={handleLockUpload}
                className="btn-glass-premium inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[34px] rounded-full text-xs font-semibold text-[#091E42] dark:text-sky-200 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lock Upload</span>
              </button>
            </div>
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`group rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30'
                : 'border-slate-300 dark:border-sky-400/35 bg-slate-50/70 dark:bg-[#08162B]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInputChange}
              className="sr-only"
              id="synsolarise-site-photo-input"
            />

            <div className="icon-frame-emerald mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3">
              <Camera className="w-6 h-6" aria-hidden="true" />
            </div>

            <p className="font-display text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white">
              Drag &amp; drop SYNSOLARISE site pictures here, or choose files
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Supports JPG, PNG &amp; WEBP · Automatically embeds the SYNSOLARISE logo &amp; diagonal watermark on every uploaded photo
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <label
                htmlFor="synsolarise-site-photo-input"
                className="btn-cobalt-glow inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                {isProcessing ? 'Optimizing Images...' : 'Select Site Pictures'}
              </label>

              {stagedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStagedFiles([])}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-sky-400/30 rounded-md cursor-pointer"
                >
                  Clear Queue ({stagedFiles.length})
                </button>
              )}
            </div>
          </div>

          {/* Staged Thumbnails */}
          {stagedFiles.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[#0B1F3A] dark:text-sky-300 mb-2">
                Ready to Publish ({stagedFiles.length} photo{stagedFiles.length > 1 ? 's' : ''})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {stagedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-[#08162B] aspect-[4/3]"
                  >
                    <img
                      src={file.dataUrl}
                      alt={file.fileName}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${file.fileName}`}
                      onClick={() =>
                        setStagedFiles((prev) => prev.filter((item) => item.id !== file.id))
                      }
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-950/75 text-white inline-flex items-center justify-center hover:bg-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="site-photo-title"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                Site / Project Name
              </label>
              <input
                id="site-photo-title"
                type="text"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                placeholder="e.g. DHA Phase 6 · 8 kW Hybrid"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="site-photo-location"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                City / Location
              </label>
              <input
                id="site-photo-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Karachi / Lahore"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="site-photo-capacity"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                System Capacity (kW / kWh)
              </label>
              <input
                id="site-photo-capacity"
                type="text"
                value={systemCapacity}
                onChange={(e) => setSystemCapacity(e.target.value)}
                placeholder="e.g. 15 kW GoodWe + 16 kWh"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="site-photo-category"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                Installation Category
              </label>
              <select
                id="site-photo-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SitePhotoCategory)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              >
                {PHOTO_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1">
              <label
                htmlFor="site-photo-notes"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                Installation Details / Technical Caption
              </label>
              <input
                id="site-photo-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 12× 645W Bifacial on elevated L2 structure, 6mm DC cabling & OPAS protection"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Publish Site Picture{stagedFiles.length > 1 ? 's' : ''}
            </button>
          </div>

          {uploadError && (
            <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-500/30 rounded-md px-3 py-2">
              {uploadError}
            </p>
          )}
          {uploadSuccess && (
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-400/40 rounded-md px-3 py-2">
              {uploadSuccess}
            </p>
          )}
        </form>
        )}

        {/* Gallery Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter SYNSOLARISE site pictures"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-[#0B1F3A] border border-slate-200 dark:border-sky-400/25 rounded-lg"
        >
          {PHOTO_CATEGORIES.map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab)}
                className={`interactive-tile-lift px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1F3A] text-white dark:bg-emerald-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Site Photo Column Gallery */}
        {visiblePhotos.length === 0 ? (
          <div className="card-surface-gradient border border-slate-200 dark:border-sky-400/25 rounded-xl p-10 text-center">
            <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
              No site pictures in this category yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-emerald-600 rounded-md cursor-pointer"
            >
              Show All Site Pictures
            </button>
          </div>
        ) : (
          <div className="card-surface-gradient border border-slate-200 dark:border-sky-400/25 rounded-xl overflow-hidden">
            {/* Desktop Column Format Header Bar */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 bg-[#0B1F3A] text-white font-mono text-[11px] font-semibold uppercase tracking-wider">
              <div className="lg:col-span-4">01 · Watermarked Site Photo</div>
              <div className="lg:col-span-3">02 · Project &amp; Location</div>
              <div className="lg:col-span-3">03 · System Capacity &amp; Details</div>
              <div className="lg:col-span-2 text-right">04 · Date &amp; Actions</div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-sky-400/20">
              {visiblePhotos.map((photo, idx) => (
                <article
                  key={photo.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5 items-center hover:bg-slate-50/75 dark:hover:bg-[#133159]/45 transition-colors"
                >
                  {/* Column 1: Photo + Branded Watermark Frame */}
                  <div className="lg:col-span-4">
                    <div className="relative aspect-[16/10] bg-[#051026] rounded-lg overflow-hidden border border-slate-200 dark:border-sky-400/25">
                      <img
                        src={photo.imageDataUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-30 pointer-events-none"
                      />
                      <ResilientImage
                        src={photo.imageDataUrl}
                        alt={photo.title}
                        fallbackTitle={photo.title}
                        className="relative z-10 w-full h-full object-contain p-1"
                      />
                      {!photo.isUserUpload && (
                        <div
                          aria-hidden="true"
                          className="absolute bottom-2 left-2 z-20 px-2 py-0.5 rounded bg-[#051026]/88 border border-emerald-400/50 text-[10px] font-mono font-bold text-emerald-300 pointer-events-none"
                        >
                          SYNSOLARISE
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setInspectedPhoto(photo)}
                        aria-label={`Enlarge ${photo.title}`}
                        className="btn-glass-dark interactive-tile-lift absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white rounded-full cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Enlarge
                      </button>
                    </div>
                  </div>

                  {/* Column 2: Project Title, Category & Location */}
                  <div className="lg:col-span-3 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span
                        className={`font-semibold ${
                          photo.isUserUpload
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-[#0B1F3A] dark:text-sky-300'
                        }`}
                      >
                        {photo.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{photo.location}</span>
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white leading-snug">
                      {photo.title}
                    </h3>
                    {photo.isUserUpload && (
                      <p className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mt-1">
                        Auto-Watermarked · SYNSOLARISE Logo
                      </p>
                    )}
                  </div>

                  {/* Column 3: System Capacity & Technical Caption */}
                  <div className="lg:col-span-3 min-w-0">
                    <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      {photo.systemCapacity}
                    </p>
                    <CompactTouchLine
                      text={photo.notes}
                      tone={idx % 2 === 0 ? 'emerald' : 'blue'}
                      className="mt-2"
                    />
                  </div>

                  {/* Column 4: Timestamp & Actions */}
                  <div className="lg:col-span-2 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2 text-xs pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-sky-400/15">
                    <span className="text-slate-500 dark:text-slate-400 font-mono">
                      {photo.uploadedAt}
                    </span>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <a
                        href={buildPhotoWhatsappHref(photo)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        WhatsApp
                      </a>
                      {photo.isUserUpload && isUploadUnlocked && (
                        <button
                          type="button"
                          onClick={() => handleRemoveUserPhoto(photo.id)}
                          aria-label={`Delete uploaded photo ${photo.title}`}
                          className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {inspectedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="site-photo-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/80 dark:bg-black/80"
          onClick={() => setInspectedPhoto(null)}
        >
          <div
            className="card-surface-gradient border border-slate-200 dark:border-sky-400/30 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-sky-400/20 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {inspectedPhoto.category} · {inspectedPhoto.location} ·{' '}
                  {inspectedPhoto.uploadedAt}
                </p>
                <h3
                  id="site-photo-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A] dark:text-white mt-0.5"
                >
                  {inspectedPhoto.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setInspectedPhoto(null)}
                aria-label="Close site photo viewer"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-[#0B1F3A] dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="rounded-lg overflow-hidden bg-[#0B1F3A] border border-slate-200 dark:border-sky-400/20">
                <ResilientImage
                  key={inspectedPhoto.imageDataUrl}
                  src={inspectedPhoto.imageDataUrl}
                  alt={inspectedPhoto.title}
                  fallbackTitle={inspectedPhoto.title}
                  className="w-full max-h-[480px] object-contain"
                />
              </div>

              <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {inspectedPhoto.systemCapacity}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {inspectedPhoto.notes}
              </p>

              <div className="pt-3 border-t border-slate-200 dark:border-sky-400/20 flex flex-wrap items-center justify-end gap-3">
                <a
                  href={buildPhotoWhatsappHref(inspectedPhoto)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-bold rounded-full"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Inquire on WhatsApp
                </a>
                {onRequestSimilarSite && (
                  <button
                    type="button"
                    onClick={() => {
                      const summary = `Similar to site: ${inspectedPhoto.title} (${inspectedPhoto.systemCapacity}, ${inspectedPhoto.location})`;
                      setInspectedPhoto(null);
                      onRequestSimilarSite(summary);
                    }}
                    className="btn-cobalt-glow px-5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold rounded-full cursor-pointer"
                  >
                    Request Similar System
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
