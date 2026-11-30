import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  COMPANY_INFO,
  getBatteryCapacityIndicator,
  type InverterBatteryProduct,
} from '../data/synsolariseData';
import { ResilientImage } from './ResilientImage';
import { BrandMarkLogo, SmartEquipmentIcon } from './SmartEquipmentIcon';

interface ProductPreviewModalProps {
  product: InverterBatteryProduct | null;
  productsList: InverterBatteryProduct[];
  cartItems: Record<string, number>;
  onClose: () => void;
  onSelectProduct: (product: InverterBatteryProduct) => void;
  onAddToCart: (id: string) => void;
  onUpdateCartQty: (id: string, qty: number) => void;
  onBuyNow: (id: string) => void;
  onInquireEquipment: (product: InverterBatteryProduct) => void;
}

function formatPlatformLabel(platform: InverterBatteryProduct['voltagePlatform']): string {
  if (platform === 'Portable') return 'Plug & Play Solar / All-in-One';
  if (platform === 'LV-48V') return 'LV 48V / 51.2V Hybrid';
  return 'High-Voltage (HV) ESS';
}

export function ProductPreviewModal({
  product,
  productsList,
  cartItems,
  onClose,
  onSelectProduct,
  onAddToCart,
  onUpdateCartQty,
  onBuyNow,
  onInquireEquipment,
}: ProductPreviewModalProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    setIsZoomed(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (productsList.length <= 1) return;
      const idx = productsList.findIndex((p) => p.id === product.id);
      if (idx < 0) return;

      if (e.key === 'ArrowRight') {
        const next = productsList[(idx + 1) % productsList.length];
        if (next) onSelectProduct(next);
      } else if (e.key === 'ArrowLeft') {
        const prev = productsList[(idx - 1 + productsList.length) % productsList.length];
        if (prev) onSelectProduct(prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, productsList, onClose, onSelectProduct]);

  if (!product) return null;

  const activeIndex = productsList.findIndex((p) => p.id === product.id);
  const hasPrevNext = productsList.length > 1 && activeIndex >= 0;
  const prevProduct = hasPrevNext
    ? productsList[(activeIndex - 1 + productsList.length) % productsList.length]
    : null;
  const nextProduct = hasPrevNext
    ? productsList[(activeIndex + 1) % productsList.length]
    : null;
  const qtyInCart = cartItems[product.id] ?? 0;
  const capacityIndicator = getBatteryCapacityIndicator(product);

  const handleStep = (delta: number) => {
    if (!hasPrevNext) return;
    const nextIdx = (activeIndex + delta + productsList.length) % productsList.length;
    const next = productsList[nextIdx];
    if (next) onSelectProduct(next);
  };

  const whatsappHref = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    [
      `Hello ${COMPANY_INFO.owner} (${COMPANY_INFO.name}),`,
      `I would like to buy / inquire about:`,
      `Model: ${product.modelName}`,
      `Capacity: ${product.capacityRating}`,
      `Listed SYNSOLARISE Price: ${product.synsolarisePrice}`,
      `Series: ${product.seriesCategory}`,
    ].join('\n')
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Product preview: ${product.modelName}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-5xl rounded-2xl bg-white dark:bg-[#061121] border border-slate-200 dark:border-sky-400/30 shadow-2xl overflow-hidden my-auto">
        {/* Top Gradient Accent */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#061A40] via-[#0052CC] via-[#15803D] to-[#F59E0B]"
        />

        {/* Modal Header Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-sky-400/20 bg-slate-50/80 dark:bg-[#08162B]">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMarkLogo brand={product.brand} compact />
            <SmartEquipmentIcon
              kind={
                product.voltagePlatform === 'HV'
                  ? 'hv-battery'
                  : product.type === 'Inverters'
                  ? 'inverter'
                  : 'battery'
              }
              className="w-4 h-4 text-[#0052CC] dark:text-sky-300 shrink-0"
            />
            {hasPrevNext && (
              <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                {activeIndex + 1} / {productsList.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsZoomed((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#0F2747] text-xs font-semibold text-[#091E42] dark:text-sky-200 hover:border-[#0052CC] cursor-pointer"
            >
              {isZoomed ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset 1x</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zoom Image</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close product preview"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 dark:border-sky-400/30 bg-white dark:bg-[#0F2747] text-[#091E42] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#133159] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Split Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: High-Resolution Product Image Stage + Thumbnails */}
          <div className="lg:col-span-7 bg-slate-50 dark:bg-[#08162B] p-4 sm:p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-sky-400/20">
            <div className="relative rounded-xl bg-white border border-slate-200 dark:border-sky-400/25 h-[280px] sm:h-[360px] lg:h-[400px] flex items-center justify-center overflow-hidden p-4">
              <div
                onClick={() => setIsZoomed((prev) => !prev)}
                className={`w-full h-full flex items-center justify-center transition-transform duration-300 ease-out cursor-zoom-in ${
                  isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              >
                <ResilientImage
                  key={product.imageSrc}
                  src={product.imageSrc}
                  alt={product.imageAlt}
                  fallbackTitle={product.modelName}
                  className="max-w-full max-h-full w-auto h-full object-contain select-none"
                />
              </div>

              {hasPrevNext && (
                <>
                  <button
                    type="button"
                    aria-label="Previous listed product"
                    onClick={() => handleStep(-1)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-[#061121]/90 border border-slate-300 dark:border-sky-400/40 text-[#091E42] dark:text-white shadow-md hover:border-[#0052CC] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next listed product"
                    onClick={() => handleStep(1)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-[#061121]/90 border border-slate-300 dark:border-sky-400/40 text-[#091E42] dark:text-white shadow-md hover:border-[#0052CC] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Labeled Previous / Next Listed Product Navigation Bar */}
            {hasPrevNext && prevProduct && nextProduct && (
              <div className="mt-3 flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className="btn-glass-premium flex-1 min-w-0 inline-flex items-center justify-start gap-2 px-3 py-2 min-h-[42px] rounded-xl text-left cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#0052CC] dark:text-sky-300 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Previous
                    </span>
                    <span className="block text-xs font-bold text-[#091E42] dark:text-white truncate">
                      {prevProduct.brand} · {prevProduct.capacityBand}
                    </span>
                  </div>
                </button>

                <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0 px-1.5">
                  {activeIndex + 1} / {productsList.length}
                </span>

                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className="btn-glass-premium flex-1 min-w-0 inline-flex items-center justify-end gap-2 px-3 py-2 min-h-[42px] rounded-xl text-right cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Next
                    </span>
                    <span className="block text-xs font-bold text-[#091E42] dark:text-white truncate">
                      {nextProduct.brand} · {nextProduct.capacityBand}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#0052CC] dark:text-sky-300 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Thumbnail Strip for Quick Listed Product Image Viewing */}
            {productsList.length > 1 && (
              <div className="mt-3.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Browse All Listed Product Images ({productsList.length})
                </p>
                <div className="flex items-stretch gap-2 overflow-x-auto pb-1.5">
                  {productsList.map((item) => {
                    const isCurrent = item.id === product.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        aria-label={`Preview ${item.modelName}`}
                        title={item.modelName}
                        className={`w-20 rounded-lg bg-white p-1.5 border shrink-0 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          isCurrent
                            ? 'border-[#0052CC] ring-2 ring-[#0052CC]/35 shadow-sm'
                            : 'border-slate-200 dark:border-sky-400/20 opacity-85 hover:opacity-100 hover:border-slate-400'
                        }`}
                      >
                        <div className="w-full h-11 flex items-center justify-center overflow-hidden">
                          <ResilientImage
                            src={item.imageSrc}
                            alt={item.modelName}
                            fallbackTitle={item.brand}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="font-mono text-[9px] font-bold text-[#091E42] truncate w-full text-center">
                          {item.brand}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Specs, Pricing & Instant Add-to-Cart Panel */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5 max-h-[82vh] overflow-y-auto">
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {product.seriesCategory}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#091E42] dark:text-white leading-snug mt-1">
                  {product.modelName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {product.technicalSummary}
                </p>
              </div>

              {/* Spec Summary Row */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-[#0B1F3A] px-3 py-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Rating
                  </p>
                  <p className="font-mono text-xs font-bold text-[#091E42] dark:text-white mt-0.5">
                    {product.capacityRating}
                  </p>
                  <p
                    title={capacityIndicator.tooltip}
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
                  >
                    <BatteryCharging
                      className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{capacityIndicator.label}</span>
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-[#0B1F3A] px-3 py-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Architecture
                  </p>
                  <p className="font-mono text-xs font-bold text-[#0052CC] dark:text-sky-300 mt-0.5">
                    {formatPlatformLabel(product.voltagePlatform)}
                  </p>
                </div>
              </div>

              {/* Price Showcase */}
              <div className="rounded-xl border border-emerald-700/25 dark:border-emerald-400/25 bg-emerald-50/60 dark:bg-emerald-950/25 p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    SYNSOLARISE Store Rate
                  </span>
                  <span className="font-mono text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {product.synsolarisePrice}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-1 pt-1.5 border-t border-emerald-700/15 dark:border-emerald-400/15">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    Online Portal Range
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                    {product.onlinePortalRate}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                  {product.priceNote}
                </p>
              </div>

              {/* Key Highlights */}
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Key Technical Highlights
                </p>
                <ul className="space-y-1.5">
                  {product.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-snug"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-4 h-4 rounded-full bg-emerald-700/12 dark:bg-emerald-500/20 border border-emerald-700/35 dark:border-emerald-400/45 text-emerald-700 dark:text-emerald-300 inline-flex items-center justify-center shrink-0"
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Purchase & Order Controls */}
            <div className="pt-4 border-t border-slate-200 dark:border-sky-400/20 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                {qtyInCart > 0 ? (
                  <div className="inline-flex items-center justify-between min-h-[46px] rounded-full border-2 border-emerald-700 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.modelName}`}
                      onClick={() => onUpdateCartQty(product.id, qtyInCart - 1)}
                      className="p-2 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900 rounded-full cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-xs font-bold text-[#091E42] dark:text-white tabular-nums">
                      {qtyInCart} in Cart
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.modelName}`}
                      onClick={() => onUpdateCartQty(product.id, qtyInCart + 1)}
                      className="p-2 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200/60 dark:hover:bg-emerald-900 rounded-full cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddToCart(product.id)}
                    className="btn-solar-primary inline-flex items-center justify-center gap-1.5 px-3 min-h-[46px] text-xs sm:text-sm font-bold rounded-full whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBuyNow(product.id);
                  }}
                  className="btn-solar-amber inline-flex items-center justify-center gap-1.5 px-3 min-h-[46px] text-xs sm:text-sm font-bold rounded-full whitespace-nowrap cursor-pointer"
                >
                  <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Buy Now</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp-premium inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-full text-xs font-bold whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>WhatsApp Order</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInquireEquipment(product);
                  }}
                  className="btn-glass-premium inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-full text-xs font-semibold text-[#091E42] dark:text-sky-200 whitespace-nowrap cursor-pointer"
                >
                  <span>Full Install Quote</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
