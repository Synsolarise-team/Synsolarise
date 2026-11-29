import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Download,
  FileSpreadsheet,
  Image as ImageIcon,
  MessageCircle,
  Search,
  Send,
} from 'lucide-react';
import {
  COMPANY_INFO,
  INSTALLATION_GUIDE_STEPS,
  QUOTATION_ITEM_CATEGORIES,
  SCANNED_QUOTATION_PACKAGES,
  UPLOADED_MEDIA,
  type QuotationItemCategory,
  type ScannedQuotationPackage,
} from '../data/synsolariseData';
import { CompactTouchLine } from './PointDetailItem';
import { ResilientImage } from './ResilientImage';
import { SectionHeadline } from './SectionHeadline';

interface QuotationsPackagesSectionProps {
  onApplyQuotationToForm?: (summary: string) => void;
  embedded?: boolean;
}

function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export function QuotationsPackagesSection({
  onApplyQuotationToForm,
  embedded = false,
}: QuotationsPackagesSectionProps) {
  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(
    SCANNED_QUOTATION_PACKAGES[2]?.id ?? SCANNED_QUOTATION_PACKAGES[0].id
  );
  const [activeCategory, setActiveCategory] = useState<'All' | QuotationItemCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPosterPreview, setShowPosterPreview] = useState(true);

  const selectedPackage: ScannedQuotationPackage = useMemo(
    () =>
      SCANNED_QUOTATION_PACKAGES.find((pkg) => pkg.id === selectedQuoteId) ??
      SCANNED_QUOTATION_PACKAGES[0],
    [selectedQuoteId]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return selectedPackage.items.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        q.length === 0 ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedPackage, activeCategory, searchQuery]);

  const filteredSubtotalPkr = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.totalPricePkr, 0),
    [filteredItems]
  );

  const categoryTotals = useMemo(() => {
    const totals: Record<QuotationItemCategory, number> = {
      'Inverter & Battery': 0,
      'Solar Panels & Frame': 0,
      'Breakers & Protection': 0,
      'Wires, Conduit & Hardware': 0,
      'Installation & Logistics': 0,
    };
    for (const item of selectedPackage.items) {
      totals[item.category] += item.totalPricePkr;
    }
    return totals;
  }, [selectedPackage]);

  const buildWhatsappHref = (pkg: ScannedQuotationPackage) => {
    const text = [
      `Assalam-o-Alaikum SYNSOLARISE,`,
      `I would like to book / confirm this Turnkey Solar Quotation:`,
      `- Package: ${pkg.projectTitle} (${pkg.quoteCode})`,
      `- Inverter: ${pkg.inverterSummary}`,
      `- Battery: ${pkg.batterySummary}`,
      `- Solar Panels: ${pkg.panelsSummary}`,
      `- Itemized BOQ Total: ${formatRs(pkg.itemizedTotalPkr)} (${pkg.items.length} items)`,
      `Please share availability & site survey schedule.`,
    ].join('\n');
    return `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(text)}`;
  };

  const handleDownloadCsv = (pkg: ScannedQuotationPackage) => {
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const headers = ['Sr. No.', 'Column / Category', 'Item Description', 'Qty', 'Unit Price (Rs.)', 'Total Price (Rs.)'];
    const rows = pkg.items.map((item) => [
      item.srNo,
      item.category,
      item.description,
      item.qty,
      item.unitPricePkr,
      item.totalPricePkr,
    ]);
    rows.push(['', '', 'Itemized BOQ Total', '', '', pkg.itemizedTotalPkr]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pkg.quoteCode.toLowerCase()}-boq.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleApplyToForm = (pkg: ScannedQuotationPackage) => {
    if (!onApplyQuotationToForm) return;
    const summary = `${pkg.projectTitle} [${pkg.quoteCode}] · ${pkg.inverterSummary} + ${pkg.batterySummary} + ${pkg.panelsSummary} · Itemized Total: ${formatRs(pkg.itemizedTotalPkr)}`;
    onApplyQuotationToForm(summary);
  };

  const ContainerTag = embedded ? 'div' : 'section';

  return (
    <ContainerTag
      id="turnkey-quotations"
      className={
        embedded
          ? 'space-y-8'
          : 'bg-slate-50 dark:bg-[#071426] border-b border-slate-200 dark:border-sky-400/20 py-14 lg:py-20 transition-colors duration-200'
      }
    >
      <div className={embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10'}>
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-sky-400/20">
          <div className="max-w-3xl">
            <SectionHeadline kicker="Turnkey Quotation Schedules · Structured BOQ Columns">
              Complete solar quotation sheets organized into{' '}
              <span className="text-emerald-700 dark:text-emerald-400">specific columns</span>.
            </SectionHeadline>
            <CompactTouchLine
              text="All scanned SYNSOLARISE system quotations (2.5 kW, 6 kW, 8 kW DHA, and 15 kW 3-Phase GoodWe) plus both 6-step installation workflows arranged cleanly by Sr. No., Category Column, Description, Qty, Unit Price, and Total Amount."
              tone="emerald"
              className="mt-3"
            />
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 font-mono">
            4 Turnkey Packages · 79 Verified Line Items · 6-Step Guide
          </div>
        </div>

        {/* 1. Side-by-Side System Comparison Matrix (4 Packages in Specific Columns) */}
        <div className="card-surface-gradient border border-slate-200 dark:border-sky-400/25 border-t-2 border-t-[#0B1F3A] dark:border-t-sky-400 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-400/15 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                Quick Package Matrix
              </p>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                Compare All 4 Scanned Quotation Systems Side by Side
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Select any row to open its full itemized BOQ table below
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#08162B] border-b border-slate-200 dark:border-sky-400/20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                  <th className="py-3 px-4">System &amp; Client</th>
                  <th className="py-3 px-4">Hybrid Inverter</th>
                  <th className="py-3 px-4">Lithium Battery</th>
                  <th className="py-3 px-4">Solar Panels &amp; Frame</th>
                  <th className="py-3 px-4 text-right">Itemized Total</th>
                  <th className="py-3 px-4 text-right">BOQ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-sky-400/15 text-xs sm:text-sm">
                {SCANNED_QUOTATION_PACKAGES.map((pkg) => {
                  const isSelected = pkg.id === selectedPackage.id;
                  return (
                    <tr
                      key={pkg.id}
                      onClick={() => {
                        setSelectedQuoteId(pkg.id);
                        setActiveCategory('All');
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-emerald-50/75 dark:bg-emerald-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-[#133159]/50'
                      }`}
                    >
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-display font-bold text-[#0B1F3A] dark:text-white">
                          {pkg.systemBadge}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {pkg.clientName} · {pkg.quoteCode}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-200 max-w-[200px]">
                        {pkg.inverterSummary}
                      </td>
                      <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-200 max-w-[200px]">
                        {pkg.batterySummary}
                      </td>
                      <td className="py-3.5 px-4 align-top text-slate-700 dark:text-slate-200 max-w-[210px]">
                        <p>{pkg.panelsSummary}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {pkg.structureSummary}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                        {formatRs(pkg.itemizedTotalPkr)}
                        {pkg.printedTotalPkr !== pkg.itemizedTotalPkr && (
                          <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400">
                            Flyer Ref: {formatRs(pkg.printedTotalPkr)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedQuoteId(pkg.id);
                            setActiveCategory('All');
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                              : 'bg-[#0B1F3A] text-white dark:bg-sky-600 hover:opacity-90'
                          }`}
                        >
                          {isSelected ? 'Viewing' : 'Open BOQ'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. Active Quotation Itemized Column Table */}
        <div className="card-surface-gradient border border-slate-200 dark:border-sky-400/25 border-t-2 border-t-emerald-700 dark:border-t-emerald-400 rounded-xl overflow-hidden">
          {/* Package Switcher Tabs */}
          <div className="p-4 sm:p-5 bg-slate-50/80 dark:bg-[#08162B]/85 border-b border-slate-200 dark:border-sky-400/20">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select quotation sheet">
              {SCANNED_QUOTATION_PACKAGES.map((pkg) => {
                const isActive = pkg.id === selectedPackage.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedQuoteId(pkg.id);
                      setActiveCategory('All');
                      setSearchQuery('');
                    }}
                    className={`interactive-tile-lift px-3.5 py-2.5 text-left rounded-lg border cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-emerald-600 dark:border-emerald-500'
                        : 'bg-white dark:bg-[#0F2747] text-[#0B1F3A] dark:text-slate-200 border-slate-200 dark:border-sky-400/25 hover:border-emerald-700'
                    }`}
                  >
                    <span className="block font-display text-xs sm:text-sm font-bold">
                      {pkg.systemBadge}
                    </span>
                    <span
                      className={`block font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-emerald-300 dark:text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {pkg.clientName} · {formatRs(pkg.itemizedTotalPkr)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Package Header Summary */}
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-sky-400/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {selectedPackage.quoteCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Client: {selectedPackage.clientName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Date: {selectedPackage.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>Validity: {selectedPackage.validity}</span>
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0B1F3A] dark:text-white mt-1">
                  {selectedPackage.projectTitle}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDownloadCsv(selectedPackage)}
                  className="btn-glass-premium inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#0B1F3A] dark:text-slate-100 rounded-full cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export BOQ (.csv)
                </button>
                <a
                  href={buildWhatsappHref(selectedPackage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-premium inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-bold rounded-full whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Book on WhatsApp
                </a>
                {onApplyQuotationToForm && (
                  <button
                    type="button"
                    onClick={() => handleApplyToForm(selectedPackage)}
                    className="btn-cobalt-glow inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-full cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Send to Inquiry Form
                  </button>
                )}
              </div>
            </div>

            {/* Category Cost Breakdown Strip */}
            <dl className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {(Object.keys(categoryTotals) as QuotationItemCategory[]).map((cat) => (
                <div
                  key={cat}
                  className="card-surface-gradient interactive-tile-lift border border-slate-200 dark:border-sky-400/20 rounded-lg px-3 py-2.5"
                >
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {cat}
                  </dt>
                  <dd className="font-mono text-sm font-bold text-[#0B1F3A] dark:text-white mt-0.5 tabular-nums">
                    {formatRs(categoryTotals[cat])}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Filter by Column Category + Search */}
          <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-sky-400/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter items by column category">
              {QUOTATION_ITEM_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`interactive-tile-lift px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                        : 'bg-slate-100 dark:bg-[#08162B] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#133159]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item description..."
                aria-label="Search quotation line items"
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#08162B] border border-slate-300 dark:border-sky-400/30 rounded-md text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Itemized Quotation Columns Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#0B1F3A] text-white dark:bg-[#08162B] border-b border-slate-200 dark:border-sky-400/20 text-[11px] font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4 w-16">Sr.</th>
                  <th className="py-3 px-4 w-48">Column / Category</th>
                  <th className="py-3 px-4">Item Description</th>
                  <th className="py-3 px-4 text-right w-20">Qty</th>
                  <th className="py-3 px-4 text-right w-36">Unit Price (Rs.)</th>
                  <th className="py-3 px-4 text-right w-36">Total Price (Rs.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-sky-400/15 text-xs sm:text-sm">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 px-4 text-center text-slate-500 dark:text-slate-400"
                    >
                      No line items match the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr
                      key={`${selectedPackage.id}-${item.srNo}`}
                      className="hover:bg-slate-50/90 dark:hover:bg-[#133159]/40 transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.srNo}
                      </td>
                      <td className="py-2.5 px-4 text-xs font-medium text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#0B1F3A] dark:text-slate-100">
                        {item.description}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-700 dark:text-slate-200 tabular-nums">
                        {item.qty}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {item.unitPricePkr.toLocaleString('en-PK')}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#0B1F3A] dark:text-white tabular-nums whitespace-nowrap">
                        {item.totalPricePkr.toLocaleString('en-PK')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 dark:bg-[#08162B] border-t-2 border-slate-200 dark:border-sky-400/25">
                  <td colSpan={4} className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-[#0B1F3A] dark:text-white">
                      {activeCategory === 'All'
                        ? `Grand Total (${filteredItems.length} Line Items)`
                        : `Filtered Subtotal — ${activeCategory} (${filteredItems.length} items)`}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {selectedPackage.totalInWords}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Total
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap">
                    {formatRs(filteredSubtotalPkr)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Package Highlights & Terms Footer */}
          <div className="p-4 sm:p-5 bg-slate-50/70 dark:bg-[#08162B]/60 border-t border-slate-200 dark:border-sky-400/20 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
            <div>
              <h4 className="font-display font-bold text-[#0B1F3A] dark:text-white mb-2 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                Package Highlights
              </h4>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                {selectedPackage.packageHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2">
                    <Check
                      className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display font-bold text-[#0B1F3A] dark:text-white mb-2">
                Terms &amp; Direct Support
              </h4>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                {selectedPackage.terms.map((term) => (
                  <li key={term} className="flex items-start gap-2">
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#0B1F3A] dark:text-sky-400 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 pt-3 border-t border-slate-200 dark:border-sky-400/15 font-mono text-xs text-[#0B1F3A] dark:text-sky-300">
                Call / WhatsApp: {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.email}
              </p>
            </div>
          </div>
        </div>

        {/* 3. Scanned 6-Step Installation Workflows (Synsolarise Standard & Itel + LiFePO4) */}
        <div className="card-surface-gradient border border-slate-200 dark:border-sky-400/25 border-t-2 border-t-[#0B1F3A] dark:border-t-sky-400 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-400/15 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                Standard Field Execution · Pictures 3 &amp; 4
              </p>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                Professional Solar Installation — 6-Step Workflow Columns
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowPosterPreview((prev) => !prev)}
              className="btn-glass-premium inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#061A40] dark:text-sky-200 rounded-full cursor-pointer whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              {showPosterPreview ? 'Hide Illustrated Poster' : 'Show Illustrated Poster'}
            </button>
          </div>

          {showPosterPreview && (
            <div className="p-4 bg-slate-50 dark:bg-[#08162B] border-b border-slate-200 dark:border-sky-400/20">
              <div className="max-w-4xl mx-auto rounded-lg overflow-hidden border border-slate-200 dark:border-sky-400/25">
                <ResilientImage
                  src={UPLOADED_MEDIA.stepByStepPoster}
                  alt="Synsolarise 6-step professional solar installation guide showing inverter unboxing, panel fitting, battery unboxing, battery fitting, wiring & testing, and final look"
                  fallbackTitle="6-Step Installation Workflow"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#08162B] border-b border-slate-200 dark:border-sky-400/20 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                  <th className="py-3 px-4 w-20">Step</th>
                  <th className="py-3 px-4 w-48">Site Phase</th>
                  <th className="py-3 px-4">Synsolarise Standard Series</th>
                  <th className="py-3 px-4">Itel Hybrid + LiFePO4 Lithium Series</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-sky-400/15 text-xs sm:text-sm">
                {INSTALLATION_GUIDE_STEPS.map((step) => (
                  <tr key={step.stepNo} className="hover:bg-slate-50 dark:hover:bg-[#133159]/40">
                    <td className="py-3.5 px-4 align-top font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Step {step.stepNo}
                    </td>
                    <td className="py-3.5 px-4 align-top font-semibold text-[#0B1F3A] dark:text-sky-300">
                      {step.phase}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-display font-bold text-[#0B1F3A] dark:text-white">
                        {step.synsolariseTitle}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {step.synsolariseDetail}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-display font-bold text-[#0B1F3A] dark:text-white">
                        {step.itelZingTitle}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {step.itelZingDetail}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ContainerTag>
  );
}
