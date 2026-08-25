import { ArrowRight } from '@phosphor-icons/react';
import { HERO } from '../lib/content.js';
import { Shell } from './ui/Primitives.jsx';
import HeroScope from './HeroScope.jsx';

/**
 * Asymmetric split. Wordmark and value proposition on the left, the live scope
 * on the right. Four text elements exactly: the wordmark strip, the headline,
 * one subtext paragraph, one call to action. Nothing else lives in the hero.
 */
export default function Hero() {
  return (
    <section id="top" className="relative min-h-[100dvh] pt-[64px]">
      <Shell className="grid min-h-[calc(100dvh-64px)] grid-cols-1 items-center gap-x-16 gap-y-12 py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-6 xl:col-span-5">
          <h1 className="sr-only">Jatayu, a counter-drone decision layer</h1>

          <p
            aria-hidden="true"
            className="font-display font-light leading-[0.86] tracking-[0.02em] text-ink"
            style={{ fontSize: 'clamp(4.25rem, 12vw, 9.5rem)' }}
          >
            {HERO.wordmark}
          </p>

          <p
            className="mt-7 max-w-[16ch] font-sans font-normal leading-[1.06] tracking-[-0.03em] text-ink"
            style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)' }}
          >
            {HERO.headlineTop}
            <br />
            <span className="text-ink-2">{HERO.headlineBottom}</span>
          </p>

          <p className="mt-6 max-w-[54ch] text-[15px] leading-relaxed text-ink-2">{HERO.sub}</p>

          <a
            href={HERO.cta.href}
            className="group mt-9 inline-flex items-center gap-4 border border-line-strong px-5 py-3.5 text-ink transition-colors duration-500 ease-page hover:border-signal focus-visible:border-signal"
          >
            <span className="text-[13px] font-medium tracking-tight">{HERO.cta.label}</span>
            <ArrowRight
              size={15}
              weight="light"
              className="transition-transform duration-500 ease-page group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 xl:col-span-7">
          <HeroScope />
        </div>
      </Shell>
    </section>
  );
}
