import { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  Compass,
  FolderKanban,
  MapPin,
  Menu,
  Moon,
  PlayCircle,
  ShoppingBag,
  ShoppingCart,
  Sun,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { rafScrollToElement } from '../utils/rafScroll';
import { SynsolariseLogo } from './SynsolariseLogo';

export type ThemeMode = 'light' | 'dark';
export type PrimarySection = 'store' | 'our-info';
export type InfoCategoryId =
  | 'solar-animation'
  | 'quotations'
  | 'services'
  | 'accessories'
  | 'about'
  | 'projects'
  | 'site-upload'
  | 'videos'
  | 'reviews'
  | 'location-map'
  | 'faq'
  | 'contact';

interface NavbarProps {
  onRequestQuote: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  standaloneCalculatorMode?: boolean;
  primarySection?: PrimarySection;
  isBuyingExpanded?: boolean;
  activeInfoCategory?: InfoCategoryId;
  cartItemCount?: number;
  onSelectStore?: (openCartDrawer?: boolean) => void;
  onSelectInfoCategory?: (category: InfoCategoryId) => void;
}

export function Navbar({
  onRequestQuote,
  theme,
  onToggleTheme,
  standaloneCalculatorMode = false,
  primarySection = 'store',
  isBuyingExpanded = false,
  activeInfoCategory = 'services',
  cartItemCount = 0,
  onSelectStore,
  onSelectInfoCategory,
}: NavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleScrollToSection = (id: string) => {
    setMobileOpen(false);
    rafScrollToElement(id, { durationMs: 680 });
  };

  const handleNavStore = () => {
    setMobileOpen(false);
    onSelectStore?.(false);
  };

  const handleNavInfo = (cat: InfoCategoryId) => {
    setMobileOpen(false);
    onSelectInfoCategory?.(cat);
  };

  return (
    <header className="relative z-40 bg-white/95 dark:bg-[#051026]/95 backdrop-blur-md border-b border-slate-200 dark:border-sky-400/25 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Clean Official Logo Crest + Brand Wordmark */}
        <a
          href={standaloneCalculatorMode ? './' : '#top'}
          className="group inline-flex items-center gap-3 font-display text-xl font-extrabold tracking-tight text-[#061A40] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] dark:focus-visible:ring-sky-400 rounded-md"
        >
          <span className="inline-flex p-[1.5px] rounded-lg bg-gradient-to-br from-[#FACC15] via-[#22C55E] to-[#0052CC] shadow-xs animate-logo-enter transition-transform duration-200 group-hover:scale-105">
            <span className="inline-flex items-center justify-center bg-white p-1 rounded-[6.5px]">
              <SynsolariseLogo size={34} animated showOrbit={false} />
            </span>
          </span>
          <span className="animate-brand-fade-in inline-flex flex-col leading-none">
            <span>
              SYN<span className="text-[#15803D] dark:text-emerald-400">SOLAR</span>
              <span className="text-[#0052CC] dark:text-sky-400">ISE</span>
            </span>
            <span className="font-sans text-[10px] font-bold italic tracking-wide text-[#EA580C] dark:text-amber-300 mt-0.5">
              Future is Solar
            </span>
          </span>
        </a>

        {/* Zone 2: Clean Typography Single-Line Navigation */}
        {standaloneCalculatorMode ? (
          <div className="hidden md:flex items-center gap-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#0052CC] dark:text-sky-400">
              Atomic Home Load &amp; Hybrid Sizing Tool
            </span>
          </div>
        ) : (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5 lg:gap-7"
          >
            <button
              type="button"
              onClick={() => handleScrollToSection('top')}
              className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0052CC] dark:hover:text-sky-300 underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Showcase
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection('solar-flow')}
              className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0052CC] dark:hover:text-sky-300 underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Power Controls
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection('load-calculator')}
              className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0052CC] dark:hover:text-sky-300 underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Load Calculator
            </button>

            <button
              type="button"
              onClick={handleNavStore}
              className={`text-sm font-semibold underline-offset-8 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 ${
                isBuyingExpanded
                  ? 'text-emerald-700 dark:text-emerald-400 underline'
                  : 'text-[#091E42] dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline'
              }`}
            >
              Store
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection('recent-projects')}
              className="hidden lg:inline-block text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0052CC] dark:hover:text-sky-300 underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
            >
              Projects
            </button>
          </nav>
        )}

        {/* Zone 3: Cart, Theme Toggle, Primary Request Quote CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          {standaloneCalculatorMode ? (
            <a
              href="./"
              className="btn-glass-premium inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[42px] rounded-full text-xs sm:text-sm font-semibold text-[#091E42] dark:text-white whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              Back to Website
            </a>
          ) : (
            onSelectStore && (
              <button
                type="button"
                onClick={() => onSelectStore(true)}
                aria-label={`Open hardware cart (${cartItemCount} items)`}
                className="btn-glass-premium inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full text-[#091E42] dark:text-white text-xs font-mono font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span className="tabular-nums">{cartItemCount}</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            className="btn-glass-premium interactive-tile-lift inline-flex items-center justify-center w-10 h-10 rounded-full text-[#091E42] dark:text-sky-300 shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[#091E42]" aria-hidden="true" />
            )}
          </button>

          {!standaloneCalculatorMode && (
            <>
              <motion.button
                type="button"
                onClick={onRequestQuote}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                className="btn-cobalt-glow hidden sm:inline-flex items-center justify-center px-5 py-2 min-h-[40px] text-xs lg:text-sm font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request Quote
              </motion.button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="btn-glass-premium md:hidden inline-flex items-center justify-center w-11 h-11 text-[#091E42] dark:text-white rounded-full cursor-pointer"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer with 44px+ Touch Targets */}
      {!standaloneCalculatorMode && mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-sky-400/20 bg-white dark:bg-[#0B1B33] px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleScrollToSection('top')}
              className="w-full min-h-[46px] text-left px-4 py-3 text-sm font-semibold rounded-lg bg-slate-50 dark:bg-[#102544] text-[#091E42] dark:text-white flex items-center justify-between cursor-pointer"
            >
              <span>1. Wave-Synced Showcase</span>
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection('solar-flow')}
              className="w-full min-h-[46px] text-left px-4 py-3 text-sm font-semibold rounded-lg bg-slate-50 dark:bg-[#102544] text-[#091E42] dark:text-white flex items-center justify-between cursor-pointer"
            >
              <span>2. Live Power Controls</span>
              <PlayCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection('load-calculator')}
              className="w-full min-h-[46px] text-left px-4 py-3 text-sm font-semibold rounded-lg bg-slate-50 dark:bg-[#102544] text-[#091E42] dark:text-white flex items-center justify-between cursor-pointer"
            >
              <span>3. Home Load Calculator</span>
              <Calculator className="w-4 h-4 text-[#0052CC] dark:text-sky-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleNavStore}
              className={`w-full min-h-[46px] text-left px-4 py-3 text-sm font-semibold rounded-lg flex items-center justify-between cursor-pointer ${
                isBuyingExpanded
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-50 dark:bg-[#102544] text-[#091E42] dark:text-white'
              }`}
            >
              <span>4. Inverter &amp; Battery Store</span>
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleScrollToSection('recent-projects')}
              className="w-full min-h-[46px] text-left px-4 py-3 text-sm font-semibold rounded-lg bg-slate-50 dark:bg-[#102544] text-[#091E42] dark:text-white flex items-center justify-between cursor-pointer"
            >
              <span>Recently Completed Projects</span>
              <FolderKanban className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleNavInfo('location-map')}
              className="w-full min-h-[46px] text-left px-4 py-3 text-sm font-semibold rounded-lg bg-slate-50 dark:bg-[#102544] text-[#091E42] dark:text-white flex items-center justify-between cursor-pointer"
            >
              <span>Office Map &amp; Location</span>
              <MapPin
                className={`w-4 h-4 ${
                  primarySection === 'our-info' && activeInfoCategory === 'location-map'
                    ? 'text-sky-500'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
                aria-hidden="true"
              />
            </button>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleNavStore}
                className="btn-solar-primary min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold rounded-full cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Open Store
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onRequestQuote();
                }}
                className="btn-cobalt-glow min-h-[44px] inline-flex items-center justify-center px-3 py-2.5 text-xs font-bold rounded-full cursor-pointer"
              >
                Request Quote
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
