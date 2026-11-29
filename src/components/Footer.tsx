import { COMPANY_INFO } from '../data/synsolariseData';
import type { InfoCategoryId } from './Navbar';
import { SolarEnergyBrandEmblem } from './PixelArtSynsolariseLogo';
import { AnimatedSynsolariseText } from './SynsolariseLogo';

interface FooterProps {
  onSelectStore?: () => void;
  onSelectInfoCategory?: (category: InfoCategoryId) => void;
}

export function Footer({ onSelectStore, onSelectInfoCategory }: FooterProps) {
  return (
    <footer className="bg-gradient-to-b from-[#061121] via-[#07162B] to-[#050D1A] text-slate-400 border-t-2 border-emerald-500/40 dark:border-sky-400/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-slate-800 dark:border-sky-400/15">
          <div className="space-y-3">
            <a href="#top" className="inline-block focus-visible:outline-none">
              <SolarEnergyBrandEmblem />
            </a>
            <div className="flex flex-wrap items-center gap-2.5 pl-1">
              <AnimatedSynsolariseText variant="light" className="text-base" />
              <span className="text-xs text-amber-300 font-medium">{COMPANY_INFO.tagline}</span>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-sm">
            {onSelectStore ? (
              <button
                type="button"
                onClick={onSelectStore}
                className="hover:text-white text-emerald-300 font-semibold transition-colors cursor-pointer"
              >
                Inverter &amp; Battery Store
              </button>
            ) : (
              <a href="./#buying-section" className="hover:text-white transition-colors">
                Inverter &amp; Battery Store
              </a>
            )}

            {onSelectInfoCategory ? (
              <>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('solar-animation')}
                  className="hover:text-white text-sky-300 transition-colors cursor-pointer"
                >
                  How Solar Works
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('quotations')}
                  className="hover:text-white text-emerald-300 transition-colors cursor-pointer"
                >
                  Quotations &amp; BOQ
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('services')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Services
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('accessories')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Site Requirements &amp; Accessories
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Brands &amp; About
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('projects')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Projects
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('site-upload')}
                  className="hover:text-white text-emerald-300 transition-colors cursor-pointer"
                >
                  Upload Site Photos
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('videos')}
                  className="hover:text-white text-red-300 transition-colors cursor-pointer"
                >
                  Work Videos
                </button>
                <a
                  href={COMPANY_INFO.youtubeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white text-red-400 font-semibold transition-colors"
                >
                  YouTube {COMPANY_INFO.youtubeHandle}
                </a>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('reviews')}
                  className="hover:text-white text-sky-300 transition-colors cursor-pointer"
                >
                  Client Reviews
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('location-map')}
                  className="hover:text-white text-emerald-300 font-semibold transition-colors cursor-pointer"
                >
                  Google Map &amp; Location
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('faq')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  FAQs
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInfoCategory('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </>
            ) : (
              <a href="./" className="hover:text-white transition-colors">
                Our Information
              </a>
            )}

            <a
              href="?view=load-calculator"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-300 text-emerald-400 transition-colors"
            >
              Load Calculator
            </a>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.name} · {COMPANY_INFO.owner} (
            {COMPANY_INFO.designation})
          </p>
          <p className="font-mono text-slate-300">
            {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.phoneDisplay2} · {COMPANY_INFO.email}
          </p>
        </div>
      </div>
    </footer>
  );
}
