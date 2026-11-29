import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageSquarePlus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { CompactTouchLine } from './PointDetailItem';
import { SectionHeadline } from './SectionHeadline';

export type ReviewSector = 'Residential' | 'Commercial' | 'Industrial';

export interface ClientReviewItem {
  id: string;
  clientName: string;
  roleOrSite: string;
  city: string;
  sector: ReviewSector;
  systemInstalled: string;
  rating: number;
  reviewDate: string;
  quote: string;
  isUserSubmitted?: boolean;
}

interface TestimonialsSectionProps {
  onShareFeedback: () => void;
  onOpenSiteUpload?: () => void;
}

const REVIEWS_STORAGE_KEY = 'synsolarise_client_reviews_v1';

const INITIAL_VERIFIED_REVIEWS: ClientReviewItem[] = [
  {
    id: 'rev-gawahi-15kw-goodwe',
    clientName: 'Management Desk',
    roleOrSite: 'Gawahi Medical Care',
    city: 'Karachi',
    sector: 'Commercial',
    systemInstalled: '15 kW GoodWe 3-Phase Hybrid + 16 kWh IP65 Lithium · 20× 720W Panels',
    rating: 5,
    reviewDate: 'Nov 2026',
    quote:
      'Before solar, clinic cooling and diagnostic loads faced high daytime bills and outage disruptions. SYNSOLARISE engineered a complete 15 kW GoodWe 3-phase hybrid system with hand-bore earthing, fire safety breakers, and clean 6mm cabling—delivering uninterrupted clinic power and full itemized transparency.',
  },
  {
    id: 'rev-dha-majeed-8kw',
    clientName: 'Majeed Residence',
    roleOrSite: 'DHA Homeowner',
    city: 'DHA Karachi',
    sector: 'Residential',
    systemInstalled: '8 kW Itel Hybrid + 16 kWh Lithium (8000 Cycle) · 10× 645W LONGi',
    rating: 5,
    reviewDate: 'Nov 2026',
    quote:
      'We needed an elevated roof structure with safe walkway access and full overnight lithium backup. The team fabricated a painted walkway and ladder structure, installed OPAS protection switchgear, and commissioned the 8 kW Itel inverter with 16 kWh storage cleanly on schedule.',
  },
  {
    id: 'rev-sparta-6kw-res',
    clientName: 'Residential Homeowner',
    roleOrSite: '12-Panel L2 Rooftop Site',
    city: 'Karachi',
    sector: 'Residential',
    systemInstalled: '6.6 kW IP66 Sparta Hybrid + 10 kWh Lithium · 12 Panels on L2 Frame',
    rating: 5,
    reviewDate: 'Oct 2026',
    quote:
      'Frequent load-shedding forced heavy generator usage before installation. Ayub Masih and the SYNSOLARISE crew mounted 12 panels on galvanized L2 frames, wired a neat AC/DC changeover DB, and set BMS thresholds so our ACs and home backup switch seamlessly.',
  },
  {
    id: 'rev-dual-50kw-hv',
    clientName: 'Facility Engineering Lead',
    roleOrSite: 'Commercial & Industrial HV Site',
    city: 'Karachi',
    sector: 'Industrial',
    systemInstalled: '100 kW Dual 50 kW HV Inverters + 11 Pylontech HV Modules + 1 BTU',
    rating: 5,
    reviewDate: 'Oct 2026',
    quote:
      'Parallel 50 kW high-voltage inverters with 11 Pylontech HV modules require exact BTU addressing and MCCB protection. SYNSOLARISE handled DC bus synchronization, BMS communication setup, and sustained load testing without fault trips.',
  },
];

const SECTOR_FILTERS: ('All' | ReviewSector)[] = [
  'All',
  'Residential',
  'Commercial',
  'Industrial',
];

function StarRow({
  rating,
  interactive = false,
  onSelect,
}: {
  rating: number;
  interactive?: boolean;
  onSelect?: (value: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= rating;
        if (interactive && onSelect) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onSelect(star)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              className="p-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
            >
              <Star
                className={`w-5 h-5 transition-colors ${
                  filled
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-300 dark:text-slate-600'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`w-4 h-4 ${
              filled
                ? 'fill-amber-400 text-amber-500'
                : 'text-slate-300 dark:text-slate-600'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

export function TestimonialsSection({
  onShareFeedback,
  onOpenSiteUpload,
}: TestimonialsSectionProps) {
  const [userReviews, setUserReviews] = useState<ClientReviewItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ClientReviewItem[]) : [];
    } catch {
      return [];
    }
  });

  const [activeSector, setActiveSector] = useState<'All' | ReviewSector>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Review submission state
  const [clientName, setClientName] = useState('');
  const [roleOrSite, setRoleOrSite] = useState('');
  const [city, setCity] = useState('');
  const [sector, setSector] = useState<ReviewSector>('Residential');
  const [systemInstalled, setSystemInstalled] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [quote, setQuote] = useState('');
  const [formError, setFormError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(userReviews));
    } catch {
      // Ignore storage quota issues
    }
  }, [userReviews]);

  const allReviews = useMemo(
    () => [...userReviews, ...INITIAL_VERIFIED_REVIEWS],
    [userReviews]
  );

  const visibleReviews = useMemo(() => {
    if (activeSector === 'All') return allReviews;
    return allReviews.filter((r) => r.sector === activeSector);
  }, [allReviews, activeSector]);

  const averageRating = useMemo(() => {
    if (allReviews.length === 0) return '5.0';
    const sum = allReviews.reduce((acc, item) => acc + item.rating, 0);
    return (sum / allReviews.length).toFixed(1);
  }, [allReviews]);

  const handleSubmitReview = (e: FormEvent) => {
    e.preventDefault();
    if (clientName.trim().length < 2) {
      setFormError('Please enter the client name.');
      return;
    }
    if (city.trim().length < 2) {
      setFormError('Please enter the city or site location.');
      return;
    }
    if (systemInstalled.trim().length < 3) {
      setFormError('Please specify the inverter / system installed (e.g. 6 kW Itel Hybrid).');
      return;
    }
    if (quote.trim().length < 15) {
      setFormError('Please share at least a short sentence describing the installation experience.');
      return;
    }

    const now = new Date();
    const monthYear = now.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });

    const nextReview: ClientReviewItem = {
      id: `user-rev-${Date.now()}`,
      clientName: clientName.trim(),
      roleOrSite: roleOrSite.trim() || `${sector} Client`,
      city: city.trim(),
      sector,
      systemInstalled: systemInstalled.trim(),
      rating,
      reviewDate: monthYear,
      quote: quote.trim(),
      isUserSubmitted: true,
    };

    setUserReviews((prev) => [nextReview, ...prev]);
    setActiveSector('All');
    setClientName('');
    setRoleOrSite('');
    setCity('');
    setSystemInstalled('');
    setRating(5);
    setQuote('');
    setFormError('');
    setSubmitSuccess(true);
    setIsFormOpen(false);
  };

  const handleDeleteUserReview = (id: string) => {
    setUserReviews((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section
      id="testimonials"
      className="bg-white dark:bg-[#0B1F3A] border-b border-slate-200 dark:border-sky-400/20 py-14 lg:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200 dark:border-sky-400/20">
          <div className="max-w-2xl">
            <SectionHeadline kicker="Verified Client Reviews">
              Customer experiences across{' '}
              <span className="text-emerald-700 dark:text-emerald-400">SYNSOLARISE</span>{' '}
              installations.
            </SectionHeadline>
            <CompactTouchLine
              text="Real project feedback covering hybrid inverter commissioning, lithium storage backup, structure fabrication, and protection workmanship—plus direct review submission."
              tone="emerald"
              className="mt-3"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSubmitSuccess(false);
                setIsFormOpen((prev) => !prev);
              }}
              className="btn-solar-primary interactive-tile-lift inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFormOpen ? (
                <>
                  <X className="w-4 h-4" aria-hidden="true" />
                  Close Review Form
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  Add Client Review
                </>
              )}
            </button>

            {onOpenSiteUpload && (
              <button
                type="button"
                onClick={onOpenSiteUpload}
                className="btn-glass-premium interactive-tile-lift inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-white rounded-full whitespace-nowrap shrink-0 cursor-pointer"
              >
                Upload Site Photos
                <ArrowRight className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Metrics Summary & Sector Filter Row */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <div className="inline-flex items-center gap-2">
              <StarRow rating={5} />
              <span className="font-mono font-bold text-[#0B1F3A] dark:text-white tabular-nums">
                {averageRating} / 5.0
              </span>
            </div>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {allReviews.length} Published Client Reviews
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter client reviews by sector"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#08162B] border border-slate-200 dark:border-sky-400/20 rounded-lg self-start sm:self-auto"
          >
            {SECTOR_FILTERS.map((tab) => {
              const isActive = activeSector === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSector(tab)}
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
        </div>

        {/* Success Confirmation Banner */}
        {submitSuccess && (
          <div className="mt-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Your client review has been published and saved to the SYNSOLARISE reviews board.</span>
            </div>
            <button
              type="button"
              onClick={() => setSubmitSuccess(false)}
              className="text-xs font-semibold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Interactive Review Submission Drawer */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmitReview}
            className="card-surface-gradient mt-6 border border-slate-200 dark:border-sky-400/25 border-t-2 border-t-emerald-700 dark:border-t-emerald-400 rounded-xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-sky-400/15">
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white">
                  Submit Verified Client Review
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Share feedback on planning, structure fabrication, inverter commissioning &amp; after-sales support.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Rating:
                </span>
                <StarRow rating={rating} interactive onSelect={setRating} />
              </div>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-500/30 rounded-md px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="rev-name"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  Client Name *
                </label>
                <input
                  id="rev-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Tariq Mahmood"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-role"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  Site / Organization
                </label>
                <input
                  id="rev-role"
                  type="text"
                  value={roleOrSite}
                  onChange={(e) => setRoleOrSite(e.target.value)}
                  placeholder="e.g. Clinic Owner / Homeowner"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-city"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  City / Area *
                </label>
                <input
                  id="rev-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. DHA Karachi"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-sector"
                  className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
                >
                  Sector *
                </label>
                <select
                  id="rev-sector"
                  value={sector}
                  onChange={(e) => setSector(e.target.value as ReviewSector)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="rev-system"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                Solar System Installed *
              </label>
              <input
                id="rev-system"
                type="text"
                value={systemInstalled}
                onChange={(e) => setSystemInstalled(e.target.value)}
                placeholder="e.g. 8 kW Itel Hybrid + 16 kWh Lithium Battery + 10× 645W LONGi"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="rev-quote"
                className="block text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1"
              >
                Client Review &amp; Installation Outcome *
              </label>
              <textarea
                id="rev-quote"
                rows={3}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Describe before/after electricity bill savings, backup changeover performance, and workmanship quality..."
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F2747] border border-slate-300 dark:border-sky-400/30 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md cursor-pointer"
              >
                Publish Client Review
              </button>
            </div>
          </form>
        )}

        {/* Reviews Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleReviews.map((review, idx) => (
            <article
              key={review.id}
              className={`card-surface-gradient card-interactive-lift border border-[#0B1F3A]/20 dark:border-sky-400/20 border-t-2 ${
                idx % 2 === 0
                  ? 'border-t-emerald-700 dark:border-t-emerald-400'
                  : 'border-t-[#0B1F3A] dark:border-t-sky-400'
              } rounded-xl p-6 flex flex-col justify-between`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {review.sector}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{review.city}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{review.reviewDate}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <StarRow rating={review.rating} />
                    {review.isUserSubmitted && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUserReview(review.id)}
                        aria-label={`Remove review by ${review.clientName}`}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="font-mono text-xs font-semibold text-[#0B1F3A] dark:text-sky-300 mb-2.5">
                  {review.systemInstalled}
                </p>

                <CompactTouchLine
                  text={`"${review.quote}"`}
                  tone={idx % 2 === 0 ? 'emerald' : 'blue'}
                />
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-sky-400/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-display font-bold text-[#0B1F3A] dark:text-white">
                    {review.clientName}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {' '}
                    · {review.roleOrSite}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onShareFeedback}
                  className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Request Similar Setup
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
