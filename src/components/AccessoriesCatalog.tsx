import { useMemo, useState } from 'react';
import { Check, Minus, Plus, Search, X } from 'lucide-react';
import {
  ACCESSORIES_CATALOG,
  ACCESSORY_CATEGORIES,
  GENERATED_IMAGES,
  getPointDetailText,
  type AccessoryCategory,
  type AccessoryItem,
} from '../data/synsolariseData';
import { CompactTouchLine, PointDetailItem } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { SectionHeadline } from './SectionHeadline';
import {
  SmartEquipmentIcon,
  resolveAccessoryIconKind,
} from './SmartEquipmentIcon';

interface AccessoriesCatalogProps {
  selectedAccessoryIds: string[];
  onToggleAccessory: (id: string) => void;
  onProceedToQuote: () => void;
}

export function AccessoriesCatalog({
  selectedAccessoryIds,
  onToggleAccessory,
  onProceedToQuote,
}: AccessoriesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<AccessoryCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedItem, setInspectedItem] = useState<AccessoryItem | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>([
    'ac-and-dc-cables',
    'ac-circuit-breakers',
    'surge-protection-devices',
    'fire-safety-equipment',
  ]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ACCESSORIES_CATALOG.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.ratingSpec.toLowerCase().includes(query) ||
        item.standard.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const allExpanded =
    filteredItems.length > 0 &&
    filteredItems.every((item) => expandedIds.includes(item.id));

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(filteredItems.map((i) => i.id));
    }
  };

  return (
    <section
      id="accessories"
      className="bg-white dark:bg-[#071426] border-b border-slate-200 dark:border-sky-400/20 py-14 lg:py-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Intro + Technical Panel Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-10 border-b border-slate-200 dark:border-sky-400/20">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <SectionHeadline
                kicker="Site Installation Requirements & Accessories"
                className="mb-4"
              >
                Essential{' '}
                <span className="text-emerald-700 dark:text-emerald-400">
                  AC &amp; DC wiring, breakers, SPDs
                </span>
                , earthing, and fire safety equipment.
              </SectionHeadline>
              <CompactTouchLine
                text="Every safe solar installation requires verified site accessories: double-PVC DC cabling, full-gauge AC copper wires, MCB/MCCB breakers, surge protective devices (SPDs), copper earthing, and automated fire safety equipment. Expand any item below using + / −."
                tone="emerald"
                className="max-w-2xl"
              />
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-slate-200 dark:border-sky-400/20">
              <div>
                <p className="font-mono text-sm font-semibold text-[#0B1F3A] dark:text-white">
                  {ACCESSORIES_CATALOG.length} Certified Site Protection &amp; Safety Lines
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Click + / − to inspect wiring standards or include items in your quote request.
                </p>
              </div>
              <div className="flex sm:justify-end items-center">
                {selectedAccessoryIds.length > 0 ? (
                  <button
                    type="button"
                    onClick={onProceedToQuote}
                    className="px-4 py-2.5 min-h-[40px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 tabular-nums"
                  >
                    Review {selectedAccessoryIds.length} Selected in Quote
                  </button>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Click &ldquo;Add to Quote&rdquo; on any requirement below.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-[#0B1F3A] aspect-[4/3] lg:aspect-auto lg:h-full min-h-[250px]">
              <ResilientImage
                src={GENERATED_IMAGES.distributionPanel}
                alt="Pre-wired solar AC and DC distribution box showing DC isolators, MCBs, MCCB, surge protection devices, and smart meter"
                fallbackTitle="Site Installation Protection & Distribution Panel"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Filter Controls, Expand/Collapse All & Search Bar */}
        <div className="pt-8 pb-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter site requirements and accessories by category"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-[#0B1F3A] border border-slate-200 dark:border-sky-400/25 rounded-lg"
          >
            {ACCESSORY_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`interactive-tile-lift px-3 py-2 min-h-[38px] text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white dark:bg-emerald-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white hover:bg-white dark:hover:bg-[#0F2747]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleAll}
              className="btn-glass-premium interactive-tile-lift inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-full text-xs font-mono font-semibold text-[#0B1F3A] dark:text-sky-200 cursor-pointer whitespace-nowrap"
            >
              {allExpanded ? (
                <>
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  Collapse All
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Expand All
                </>
              )}
            </button>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AC wire, SPD, fire ball..."
                aria-label="Search site installation requirements and accessories"
                className="w-full pl-9 pr-3 py-2 min-h-[42px] text-sm bg-white dark:bg-[#0B1F3A] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus:border-emerald-700"
              />
            </div>
          </div>
        </div>

        {/* Expandable/Collapsible Protection & Accessory Items (+ / -) */}
        {filteredItems.length === 0 ? (
          <div className="bg-slate-50 dark:bg-[#0F2747] border border-slate-200 dark:border-sky-400/25 rounded-lg p-10 text-center">
            <p className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              No matching electrical requirements found
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Clear the search filter or select &ldquo;All&rdquo; to view all {ACCESSORIES_CATALOG.length} items.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {filteredItems.map((item, idx) => {
              const isSelected = selectedAccessoryIds.includes(item.id);
              const isExpanded = expandedIds.includes(item.id);
              const panelId = `accessory-tab-${item.id}`;

              return (
                <article
                  key={item.id}
                  className={`card-surface-gradient card-interactive-lift group rounded-xl border overflow-hidden ${
                    isSelected
                      ? 'border-emerald-700 dark:border-emerald-400 ring-1 ring-emerald-700/20 dark:ring-emerald-400/25'
                      : 'border-[#0B1F3A]/20 dark:border-sky-400/20 hover:border-emerald-700 dark:hover:border-emerald-400'
                  }`}
                >
                  {/* Accordion Header Row with + / - Control */}
                  <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      onClick={() => toggleExpanded(item.id)}
                      className="flex-1 min-w-0 flex items-start gap-3 text-left cursor-pointer"
                    >
                      <span
                        className={`w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 mt-0.5 ${
                          idx % 2 === 0 ? 'icon-frame-emerald' : 'icon-frame-cobalt'
                        }`}
                      >
                        <SmartEquipmentIcon
                          kind={resolveAccessoryIconKind(item.id)}
                          className="w-5 h-5"
                        />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{item.standard}</span>
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors mt-0.5">
                          {item.name}
                        </h3>
                        <p className="font-mono text-xs font-medium text-emerald-800 dark:text-emerald-300 mt-0.5 tabular-nums">
                          {item.ratingSpec}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleAccessory(item.id)}
                        className={`interactive-tile-lift inline-flex items-center gap-1 px-3 py-2 min-h-[36px] text-xs font-semibold rounded-full whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'btn-solar-primary'
                            : 'btn-glass-premium text-[#0B1F3A] dark:text-slate-100'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            Quote
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        aria-label={
                          isExpanded ? `Collapse ${item.name}` : `Expand ${item.name}`
                        }
                        onClick={() => toggleExpanded(item.id)}
                        className={`interactive-tile-lift w-9 h-9 rounded-md border inline-flex items-center justify-center shrink-0 cursor-pointer ${
                          isExpanded
                            ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-emerald-600 dark:border-emerald-500'
                            : 'bg-white dark:bg-[#08162B] text-[#0B1F3A] dark:text-sky-300 border-slate-300 dark:border-sky-400/30 hover:border-emerald-700'
                        }`}
                      >
                        {isExpanded ? (
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Technical Details */}
                  {isExpanded && (
                    <div
                      id={panelId}
                      className="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-200/80 dark:border-sky-400/15 bg-white/70 dark:bg-[#08162B]/65 space-y-3"
                    >
                      <CompactTouchLine
                        text={item.summary}
                        tone={idx % 2 === 0 ? 'emerald' : 'blue'}
                      />

                      <ul className="pt-2 border-t border-slate-200/70 dark:border-sky-400/15 space-y-1">
                        {item.keySpecs.map((spec, specIdx) => {
                          const useGreen = (idx + specIdx) % 2 === 0;
                          return (
                            <PointDetailItem
                              key={spec.label}
                              compact
                              tone={useGreen ? 'emerald' : 'blue'}
                              label={
                                <>
                                  <span className="font-medium text-[#0B1F3A] dark:text-white">
                                    {spec.label}:
                                  </span>{' '}
                                  <span className="font-mono tabular-nums">{spec.value}</span>
                                </>
                              }
                              detailText={getPointDetailText(
                                `${spec.label} (${spec.value})`,
                                `${item.name} · ${item.integrationRole}`
                              )}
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

                      <div className="pt-2 border-t border-slate-200/70 dark:border-sky-400/15 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.integrationRole}
                        </span>
                        <button
                          type="button"
                          onClick={() => setInspectedItem(item)}
                          className="text-xs font-semibold text-[#0B1F3A] dark:text-sky-300 hover:text-emerald-700 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Full Datasheet
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Specification Detail Modal */}
      {inspectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spec-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/65 dark:bg-black/75"
          onClick={() => setInspectedItem(null)}
        >
          <div
            className="card-surface-gradient border border-slate-200 dark:border-sky-400/30 rounded-xl max-w-lg w-full p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="icon-frame-emerald w-10 h-10 rounded-lg inline-flex items-center justify-center shrink-0 mt-0.5">
                  <SmartEquipmentIcon
                    kind={resolveAccessoryIconKind(inspectedItem.id)}
                    className="w-5 h-5"
                  />
                </span>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {inspectedItem.category} ·{' '}
                    <span className="font-mono">{inspectedItem.standard}</span>
                  </p>
                  <h3
                    id="spec-modal-title"
                    className="font-display text-2xl font-bold text-[#0B1F3A] dark:text-white mt-1"
                  >
                    {inspectedItem.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedItem(null)}
                aria-label="Close specifications"
                className="w-10 h-10 inline-flex items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0F2747] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="font-mono text-sm font-medium text-emerald-800 dark:text-emerald-300 mt-2 tabular-nums">
              {inspectedItem.ratingSpec}
            </p>

            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mt-4">
              {inspectedItem.summary}
            </p>

            <div className="mt-5 pt-5 border-t border-slate-200 dark:border-sky-400/20">
              <p className="text-xs font-semibold text-[#0B1F3A] dark:text-sky-300 mb-1">
                System Integration Role
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {inspectedItem.integrationRole}
              </p>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-200 dark:border-sky-400/20">
              <p className="text-xs font-semibold text-[#0B1F3A] dark:text-sky-300 mb-3">
                Technical Parameters
              </p>
              <dl className="divide-y divide-slate-100 dark:divide-sky-400/15 border border-slate-200 dark:border-sky-400/25 rounded-md bg-white dark:bg-[#0F2747]">
                {inspectedItem.keySpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-sm"
                  >
                    <dt className="text-slate-600 dark:text-slate-300">{spec.label}</dt>
                    <dd className="font-mono font-medium text-[#0B1F3A] dark:text-white tabular-nums text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setInspectedItem(null)}
                className="px-4 py-2.5 min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#0F2747] hover:bg-slate-200 dark:hover:bg-[#133159] rounded-md transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleAccessory(inspectedItem.id);
                  setInspectedItem(null);
                }}
                className="px-4 py-2.5 min-h-[40px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-md transition-colors cursor-pointer"
              >
                {selectedAccessoryIds.includes(inspectedItem.id)
                  ? 'Remove from Quote'
                  : 'Add to Quote Scope'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
