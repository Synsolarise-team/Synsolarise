import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Film,
  Play,
  Plus,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import {
  COMPANY_INFO,
  SYNSOLARISE_WORK_VIDEOS,
  UPLOADED_MEDIA,
  WORK_VIDEO_CATEGORIES,
  type WorkVideoCategory,
  type WorkVideoItem,
} from '../data/synsolariseData';
import { CompactTouchLine } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { SectionHeadline } from './SectionHeadline';

interface WorkVideosSectionProps {
  onRequestSimilarSystem?: (summary: string) => void;
}

const CUSTOM_VIDEOS_STORAGE_KEY = 'synsolarise_custom_work_videos_v1';

function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[A-Za-z0-9_-]{11}$/.test(seg) ? seg : null;
    }
    const vParam = url.searchParams.get('v');
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) return vParam;
    const parts = url.pathname.split('/').filter(Boolean);
    const embedOrShortsIdx = parts.findIndex(
      (p) => p === 'shorts' || p === 'embed' || p === 'live'
    );
    if (embedOrShortsIdx >= 0 && parts[embedOrShortsIdx + 1]) {
      const candidate = parts[embedOrShortsIdx + 1];
      if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) return candidate;
    }
  } catch {
    // Fallback regex
  }
  const match = trimmed.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function WorkVideosSection({ onRequestSimilarSystem }: WorkVideosSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [customVideos, setCustomVideos] = useState<WorkVideoItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(CUSTOM_VIDEOS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as WorkVideoItem[]) : [];
    } catch {
      return [];
    }
  });

  const [activeCategory, setActiveCategory] = useState<WorkVideoCategory>('All');
  const [stageMode, setStageMode] = useState<'youtube' | 'local-promo'>('youtube');
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    SYNSOLARISE_WORK_VIDEOS[0].id
  );

  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newHighlight, setNewHighlight] = useState('');
  const [newCategory, setNewCategory] =
    useState<Exclude<WorkVideoCategory, 'All'>>('Hybrid & BMS Sync');
  const [newDescription, setNewDescription] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOM_VIDEOS_STORAGE_KEY,
        JSON.stringify(customVideos)
      );
    } catch {
      // Ignore storage write failures
    }
  }, [customVideos]);

  const allVideos = useMemo(
    () => [...customVideos, ...SYNSOLARISE_WORK_VIDEOS],
    [customVideos]
  );

  const visibleVideos = useMemo(() => {
    if (activeCategory === 'All') return allVideos;
    return allVideos.filter((v) => v.category === activeCategory);
  }, [allVideos, activeCategory]);

  const activeVideo = useMemo(
    () => allVideos.find((v) => v.id === selectedVideoId) ?? allVideos[0],
    [allVideos, selectedVideoId]
  );

  const handleSelectVideo = (video: WorkVideoItem) => {
    setStageMode('youtube');
    setSelectedVideoId(video.id);
    window.setTimeout(() => {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const handleAddVideo = (e: FormEvent) => {
    e.preventDefault();
    const ytId = extractYoutubeId(youtubeUrlInput);
    if (!ytId) {
      setFormError(
        'Please paste a valid YouTube link (e.g. https://youtu.be/... or youtube.com/watch?v=...).'
      );
      return;
    }
    if (newTitle.trim().length < 4) {
      setFormError('Please enter a video title describing the installation work.');
      return;
    }

    const item: WorkVideoItem = {
      id: `yt-custom-${Date.now()}`,
      youtubeId: ytId,
      title: newTitle.trim(),
      category: newCategory,
      systemHighlight: newHighlight.trim() || 'SYNSOLARISE Field Installation',
      description:
        newDescription.trim() ||
        'Field solar installation and commissioning clip from SYNSOLARISE YouTube.',
      isUserAdded: true,
    };

    setCustomVideos((prev) => [item, ...prev]);
    setSelectedVideoId(item.id);
    setStageMode('youtube');
    setActiveCategory('All');
    setYoutubeUrlInput('');
    setNewTitle('');
    setNewHighlight('');
    setNewDescription('');
    setFormError('');
    setIsAddFormOpen(false);
  };

  const handleDeleteCustomVideo = (id: string) => {
    setCustomVideos((prev) => prev.filter((v) => v.id !== id));
    if (selectedVideoId === id) {
      setSelectedVideoId(SYNSOLARISE_WORK_VIDEOS[0].id);
    }
  };

  return (
    <section
      id="work-videos"
      className="bg-slate-50 dark:bg-[#071426] border-b border-slate-200 dark:border-sky-400/20 py-14 lg:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header + Channel Link */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-sky-400/20">
          <div className="max-w-3xl">
            <SectionHeadline kicker="SYNSOLARISE Work Videos · YouTube @synsolarise">
              Watch our real field{' '}
              <span className="text-emerald-700 dark:text-emerald-400">
                installations &amp; commissioning
              </span>{' '}
              videos.
            </SectionHeadline>
            <CompactTouchLine
              text="Explore authentic client site videos from the SYNSOLARISE YouTube channel covering Solis 50 kW HV stacks, commercial 3-phase zero export, Itel BMS sync, elevated structures, and breaker/protection installations."
              tone="emerald"
              className="mt-3"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={COMPANY_INFO.youtubeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Youtube className="w-4 h-4" aria-hidden="true" />
              Visit YouTube ({COMPANY_INFO.youtubeHandle})
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setIsAddFormOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-white bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 hover:border-emerald-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAddFormOpen ? (
                <>
                  <X className="w-4 h-4" aria-hidden="true" />
                  Close
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  Add Video Link
                </>
              )}
            </button>
          </div>
        </div>

        {/* Add Custom YouTube Work Video Form */}
        {isAddFormOpen && (
          <form
            onSubmit={handleAddVideo}
            className="bg-white dark:bg-[#0F2747] border border-slate-200 dark:border-sky-400/25 border-t-2 border-t-emerald-700 dark:border-t-emerald-400 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-sky-400/15">
              <h3 className="font-display text-base font-bold text-[#0B1F3A] dark:text-white">
                Add Another SYNSOLARISE YouTube Video
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Paste any youtube.com or youtu.be URL
              </span>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-500/30 rounded-md px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label
                  htmlFor="yt-url-input"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  YouTube Video URL *
                </label>
                <input
                  id="yt-url-input"
                  type="text"
                  value={youtubeUrlInput}
                  onChange={(e) => setYoutubeUrlInput(e.target.value)}
                  placeholder="https://youtu.be/..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="yt-title-input"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  Work Video Title *
                </label>
                <input
                  id="yt-title-input"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. GoodWe 10 kW Hybrid Site"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="yt-cat-select"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  Category
                </label>
                <select
                  id="yt-cat-select"
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as Exclude<WorkVideoCategory, 'All'>)
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                >
                  {WORK_VIDEO_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="yt-highlight-input"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  System Capacity / Brand
                </label>
                <input
                  id="yt-highlight-input"
                  type="text"
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  placeholder="e.g. 10 kW GoodWe + 10 kWh"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex-1">
                <label
                  htmlFor="yt-desc-input"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  Short Technical Summary
                </label>
                <input
                  id="yt-desc-input"
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Optional description of inverter, battery, or rooftop work..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add to Video Collection
              </button>
            </div>
          </form>
        )}

        {/* Featured Embedded Video Stage */}
        <div
          ref={stageRef}
          className="card-surface-gradient card-interactive-lift border border-slate-200 dark:border-sky-400/25 border-t-2 border-t-[#0B1F3A] dark:border-t-sky-400 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-3.5 bg-slate-100 dark:bg-[#08162B] border-b border-slate-200 dark:border-sky-400/20 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0B1F3A] dark:text-sky-300">
              <Film className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>
                {stageMode === 'local-promo'
                  ? 'SYNSOLARISE Site Walkthrough (MP4)'
                  : `Now Playing · ${activeVideo.category}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStageMode('youtube')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  stageMode === 'youtube'
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'bg-white dark:bg-[#0F2747] text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-sky-400/25'
                }`}
              >
                YouTube Work Clips
              </button>
              <button
                type="button"
                onClick={() => setStageMode('local-promo')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  stageMode === 'local-promo'
                    ? 'bg-[#0B1F3A] text-white dark:bg-sky-600'
                    : 'bg-white dark:bg-[#0F2747] text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-sky-400/25'
                }`}
              >
                100 kW Dual HV Walkthrough (Direct Video)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-8 bg-black aspect-video w-full">
              {stageMode === 'local-promo' ? (
                <video
                  key={UPLOADED_MEDIA.promoVideo}
                  src={UPLOADED_MEDIA.promoVideo}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <iframe
                  key={activeVideo.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              )}
            </div>

            <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-sky-400/20">
              <div>
                <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {stageMode === 'local-promo'
                    ? 'Dual 50 kW HV + 11 Pylontech Modules'
                    : activeVideo.systemHighlight}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A] dark:text-white mt-1">
                  {stageMode === 'local-promo'
                    ? '50 kW + 50 kW High-Voltage Inverter & 11-Module Pylontech ESS'
                    : activeVideo.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                  {stageMode === 'local-promo'
                    ? 'Direct field walkthrough recorded at a SYNSOLARISE commercial high-voltage site featuring dual 50 kW parallel inverters, 11 Pylontech HV battery modules, 1 BTU controller, and MCCB switchgear.'
                    : activeVideo.description}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-sky-400/15">
                {stageMode === 'youtube' && (
                  <a
                    href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md"
                  >
                    <Youtube className="w-4 h-4" aria-hidden="true" />
                    Watch Full Video on YouTube
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                {onRequestSimilarSystem && (
                  <button
                    type="button"
                    onClick={() =>
                      onRequestSimilarSystem(
                        `Video Reference: ${
                          stageMode === 'local-promo'
                            ? 'Dual 50 kW HV + 11 Pylontech ESS'
                            : activeVideo.title
                        }`
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md cursor-pointer"
                  >
                    Request Similar System Quote
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter SYNSOLARISE work videos"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-[#0B1F3A] border border-slate-200 dark:border-sky-400/25 rounded-lg"
        >
          {WORK_VIDEO_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`interactive-tile-lift px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1F3A] text-white dark:bg-emerald-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Video Collection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleVideos.map((video, idx) => {
            const isSelected =
              stageMode === 'youtube' && activeVideo.id === video.id;
            return (
              <article
                key={video.id}
                className={`card-surface-gradient card-interactive-lift border ${
                  isSelected
                    ? 'border-emerald-700 dark:border-emerald-400 ring-1 ring-emerald-700/30'
                    : 'border-[#0B1F3A]/20 dark:border-sky-400/20'
                } border-t-2 ${
                  idx % 2 === 0
                    ? 'border-t-emerald-700 dark:border-t-emerald-400'
                    : 'border-t-[#0B1F3A] dark:border-t-sky-400'
                } rounded-xl overflow-hidden flex flex-col justify-between`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => handleSelectVideo(video)}
                    aria-label={`Play ${video.title}`}
                    className="relative aspect-video w-full bg-[#0B1F3A] overflow-hidden block group cursor-pointer"
                  >
                    <ResilientImage
                      src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                      alt={video.title}
                      fallbackTitle={video.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-red-600/95 text-white inline-flex items-center justify-center shadow-lg group-hover:bg-emerald-600 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all duration-200">
                        <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </button>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {video.category}
                      </span>
                      {video.isUserAdded && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomVideo(video.id)}
                          aria-label={`Remove ${video.title}`}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white leading-snug">
                      {video.title}
                    </h3>

                    <p className="font-mono text-[11px] font-semibold text-[#0B1F3A] dark:text-sky-300 mt-1.5">
                      {video.systemHighlight}
                    </p>

                    <CompactTouchLine
                      text={video.description}
                      tone={idx % 2 === 0 ? 'emerald' : 'blue'}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="px-5 py-3 bg-slate-50 dark:bg-[#08162B] border-t border-slate-200 dark:border-sky-400/15 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSelectVideo(video)}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0B1F3A] dark:text-sky-300 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    {isSelected ? 'Playing Above' : 'Watch Here'}
                  </button>

                  <a
                    href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400 hover:underline"
                  >
                    YouTube
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
