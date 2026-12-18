import { ArrowDown } from 'lucide-react';
import { ASSETS } from '../data/catalog.js';
import { ResilientImage } from './ResilientImage.jsx';

export function ShopHero({ onInspectFlagship }) {
  return (
    <section
      id="featured"
      className="bg-[#000000] text-[#FFFFFF] py-12 lg:py-16 border-b border-white/14 scroll-mt-[72px]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Storefront Intro */}
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[#B2B2B2]">
            MONVE STOREFRONT &nbsp;·&nbsp; SERIES I HARDWARE
          </p>

          <h1
            className="font-serif-display font-semibold tracking-[-0.025em] leading-[0.98]"
            style={{
              fontSize: 'clamp(2.65rem, 4.4vw, 4.25rem)',
              textWrap: 'balance',
            }}
          >
            <span className="text-[#C7C7C7]">Silence, sculpted in</span>{' '}
            <span className="italic font-medium text-[#FFFFFF]">
              layered titanium.
            </span>
          </h1>

          <p className="text-base text-[#B2B2B2] leading-relaxed max-w-[46ch]">
            Order reference closed-back planar headphones, Class-A desktop
            amplification, and sculpted studio objects directly from the MONVE
            atelier.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#shop"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[10px] bg-[#FFFFFF] text-[#000000] text-[13px] font-semibold hover:bg-[#E5E5E5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
            >
              <span>Shop All Hardware</span>
              <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onInspectFlagship}
              className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-[10px] bg-[#0D0D0D] border border-white/18 text-[#FFFFFF] text-[13px] font-semibold hover:border-white/50 hover:bg-[#181818] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
            >
              <span>Buy Monve One</span>
              <span className="font-mono-tabular text-[#B2B2B2]">$580</span>
            </button>
          </div>
        </div>

        {/* Right Hero Frame */}
        <div className="lg:col-span-7">
          <div className="rounded-[18px] overflow-hidden border border-white/14 bg-[#0D0D0D]">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <ResilientImage
                src={ASSETS.heroHeadphones}
                alt="Monve One brushed titanium and warm sand leather headphones resting on travertine plinth"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="px-6 py-3.5 bg-[#0D0D0D] border-t border-white/14 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tabular">
              <span className="text-[#FFFFFF]">
                MONVE ONE &nbsp;·&nbsp; IN STOCK
              </span>
              <span className="text-[#7A7A7A]">
                COMPLIMENTARY EXPRESS SHIPPING OVER $300
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
