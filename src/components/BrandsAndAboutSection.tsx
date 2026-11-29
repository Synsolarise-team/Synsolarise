import { useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  BRANDS_SHOWCASE,
  COMPANY_INFO,
  UPLOADED_MEDIA,
  WHY_CHOOSE_POINTS,
  getPointDetailText,
} from '../data/synsolariseData';
import { CompactTouchLine, PointDetailItem } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { SectionHeadline } from './SectionHeadline';
import { AnimatedSynsolariseText, SynsolariseLogo } from './SynsolariseLogo';
import { BrandMarkLogo } from './SmartEquipmentIcon';

const ABOUT_CAPABILITIES = [
  'Solar planning & electrical load design',
  'On-grid, hybrid & zero-export systems',
  'AC/DC protection, earthing & switchgear',
  'Inverter programming & commissioning',
];

export function BrandsAndAboutSection() {
  const [expandedQualityIds, setExpandedQualityIds] = useState<Record<string, boolean>>({});

  const toggleQualityDetail = (num: string) => {
    setExpandedQualityIds((prev) => ({
      ...prev,
      [num]: !prev[num],
    }));
  };

  return (
    <>
      {/* Section: Our Brands & Technology */}
      <section
        id="brands"
        className="bg-slate-50 dark:bg-[#0B1F3A] border-b border-slate-200 dark:border-sky-400/20 py-16 lg:py-20 transition-colors duration-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200 dark:border-sky-400/20">
            <div className="max-w-2xl">
              <SectionHeadline kicker="Our Brands & Technology">
                Proven solar inverters,{' '}
                <span className="text-emerald-700 dark:text-emerald-400">lithium storage</span>, and PV modules we install
                and configure.
              </SectionHeadline>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Equipment brands listed represent hardware platforms our engineering team installs,
              configures, and commissions; no official dealership or exclusive partnership is
              claimed.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {BRANDS_SHOWCASE.map((brand, idx) => (
              <div
                key={brand.name}
                className={`card-surface-gradient card-interactive-lift border border-[#0B1F3A]/15 dark:border-sky-400/20 border-t-2 ${
                  idx % 2 === 0
                    ? 'border-t-emerald-700 dark:border-t-emerald-400'
                    : 'border-t-[#0B1F3A] dark:border-t-sky-400'
                } rounded-xl p-5 flex flex-col justify-between hover:border-emerald-700/50 dark:hover:border-emerald-400/50`}
              >
                <div>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-3">
                    {brand.domain}
                  </p>
                  <div className="min-h-[34px] flex items-center">
                    <BrandMarkLogo brand={brand.name} />
                  </div>
                  <h3 className="sr-only">{brand.name}</h3>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-sky-400/15">
                  <CompactTouchLine
                    text={brand.technologyNote}
                    tone={idx % 2 === 0 ? 'emerald' : 'blue'}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section: Why Choose SYNSOLARISE & About Us */}
      <section
        id="about"
        className="bg-white dark:bg-[#071426] border-b border-slate-200 dark:border-sky-400/20 py-16 lg:py-24 transition-colors duration-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* About Us + Owner & Solar Consultant Profile */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pb-14 border-b border-slate-200 dark:border-sky-400/20">
            <div className="lg:col-span-7">
              <SectionHeadline kicker="About SYNSOLARISE" className="mb-5">
                From solar planning to power generation—
                <span className="text-emerald-700 dark:text-emerald-400">one accountable</span> engineering team.
              </SectionHeadline>
              <div className="space-y-2.5">
                <CompactTouchLine
                  text="SYNSOLARISE provides complete solar energy solutions, guiding clients from early site planning and electrical system design to equipment installation, inverter programming, commissioning, and ongoing technical support."
                  tone="emerald"
                />
                <CompactTouchLine
                  text="Whether powering a single family home with hybrid battery backup, eliminating export issues on a commercial plaza with CT zero-export control, or integrating high-capacity industrial inverters and AC/DC switchgear, our work prioritizes safe wiring, reliable performance, and long-term serviceability."
                  tone="blue"
                />
              </div>

              <ul className="mt-6 pt-5 border-t border-emerald-700/25 dark:border-emerald-400/25 grid grid-cols-1 gap-1.5">
                {ABOUT_CAPABILITIES.map((cap, idx) => {
                  const useGreen = idx % 2 === 0;
                  return (
                    <PointDetailItem
                      key={cap}
                      tone={useGreen ? 'emerald' : 'blue'}
                      label={cap}
                      detailText={getPointDetailText(cap, 'About SYNSOLARISE')}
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
            </div>

            <div className="lg:col-span-5">
              <div className="card-surface-dark-gradient card-interactive-lift text-white rounded-xl p-6 sm:p-8 border border-sky-400/25">
                <div className="flex items-center gap-4 pb-5 border-b border-slate-700/80 dark:border-sky-400/20">
                  <div className="bg-white rounded-lg p-1.5 shrink-0">
                    <SynsolariseLogo size={54} animated />
                  </div>
                  <div>
                    <AnimatedSynsolariseText variant="light" bordered className="text-xl" />
                    <p className="text-xs text-emerald-300 mt-1.5">Future is Solar</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-400">Leadership &amp; Consultation</dt>
                    <dd className="text-base font-semibold text-white mt-0.5">
                      {COMPANY_INFO.owner}
                    </dd>
                    <dd className="text-xs text-emerald-300">{COMPANY_INFO.designation}</dd>
                  </div>
                  <div className="pt-3 border-t border-slate-700/80 dark:border-sky-400/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <dt className="text-xs text-slate-400">Phone / WhatsApp</dt>
                      <dd className="font-mono text-sm text-white mt-0.5 tabular-nums">
                        {COMPANY_INFO.phoneDisplay}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Email</dt>
                      <dd className="font-mono text-sm text-white mt-0.5 break-all">
                        {COMPANY_INFO.email}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Regional EPC Presence & Brand Hardware Visuals */}
          <div className="pt-10 pb-12 border-b border-slate-200 dark:border-sky-400/20">
            <div className="max-w-2xl mb-6">
              <SectionHeadline kicker="Nationwide Solar Dispatch · Pakistan Network" compact>
                Powering homes, offices, and industries nationwide.
              </SectionHeadline>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  src: UPLOADED_MEDIA.epcMastermindOverview,
                  title: 'SYNSOLARISE Full-Efficiency EPC Overview',
                  caption: 'Ayub Masih · Multi-brand inverters, rooftop arrays & full-efficiency execution.',
                },
                {
                  src: UPLOADED_MEDIA.itelNationwideMap,
                  title: 'Pakistan Clean-Energy Coverage Network',
                  caption: 'Serving Karachi, Lahore, Islamabad, Peshawar & industrial hubs across Pakistan.',
                },
                {
                  src: UPLOADED_MEDIA.itelEasyInstallPakistan,
                  title: 'iTel Energy × SYNSOLARISE Easy Installation',
                  caption: 'Streamlined 50 kW & stacked lithium commissioning with turnkey team support.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="card-surface-gradient card-interactive-lift rounded-xl border border-slate-200 dark:border-sky-400/25 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] w-full bg-[#040C18] overflow-hidden border-b border-slate-200 dark:border-sky-400/20">
                    <ResilientImage
                      src={card.src}
                      alt={card.title}
                      fallbackTitle={card.title}
                      className="w-full h-full object-contain bg-[#040C18]"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="font-display text-sm font-bold text-[#061A40] dark:text-white">
                      {card.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {card.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Why Choose SYNSOLARISE (All 9 Qualities with View Text Detail Buttons) */}
          <div className="pt-14">
            <div className="max-w-2xl mb-10">
              <SectionHeadline kicker="Why Choose SYNSOLARISE" compact>
                Nine engineering standards behind every solar installation.
              </SectionHeadline>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {WHY_CHOOSE_POINTS.map((point, idx) => {
                const isExpanded = Boolean(expandedQualityIds[point.number]);
                const isEmerald = idx % 2 === 0;
                return (
                  <button
                    key={point.number}
                    type="button"
                    onClick={() => toggleQualityDetail(point.number)}
                    aria-expanded={isExpanded}
                    className={`card-surface-gradient card-interactive-lift group w-full text-left border border-[#0B1F3A]/20 dark:border-sky-400/20 border-t-2 ${
                      isEmerald
                        ? 'border-t-emerald-700 dark:border-t-emerald-400'
                        : 'border-t-[#0B1F3A] dark:border-t-sky-400'
                    } rounded-xl p-4 sm:p-5 flex flex-col justify-between hover:border-emerald-700 dark:hover:border-emerald-400 cursor-pointer`}
                  >
                    <div className="w-full">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`${
                            isEmerald ? 'icon-frame-emerald' : 'icon-frame-cobalt'
                          } inline-flex items-center justify-center px-2.5 py-0.5 rounded-md font-mono text-xs font-semibold tabular-nums`}
                        >
                          {point.number}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-sky-300">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          )}
                        </span>
                      </div>

                      <h4 className="font-display text-base font-bold text-[#0B1F3A] dark:text-white mt-1.5">
                        {point.title}
                      </h4>

                      <p
                        className={`mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 ${
                          isExpanded ? 'leading-relaxed' : 'truncate'
                        }`}
                      >
                        {point.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
