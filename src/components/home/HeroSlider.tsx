'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { HeroSlide, Product } from '@/lib/types';
import { formatINR } from '@/lib/format';

const SLIDE_MS = 8500;
const FADE_START_MS = 7900;
const TICK_MS = 50;
const subscribeToMotionPreference = (onChange: () => void) => {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const getMotionPreference = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getServerMotionPreference = () => false;
const hotspotPosition = (value: number) => value / 100;

export default function HeroSlider({ slides, products }: { slides: HeroSlide[]; products: Product[] }) {
  const [index, setIndex] = useState(0);
  const [cycleStart, setCycleStart] = useState(() => Date.now());
  const [fadeOpacity, setFadeOpacity] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
  const frameRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);
  const wasHidden = useRef(false);
  const hoverActive = useRef(false);
  const focusActive = useRef(false);
  const pauseStarted = useRef<number | null>(null);
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, getMotionPreference, getServerMotionPreference);
  const total = slides.length;

  const updatePauseState = useCallback(() => {
    const shouldPause = hoverActive.current || focusActive.current;
    if (shouldPause && pauseStarted.current === null) {
      pauseStarted.current = Date.now();
      setIsPaused(true);
    } else if (!shouldPause && pauseStarted.current !== null) {
      const pausedFor = Date.now() - pauseStarted.current;
      pauseStarted.current = null;
      setCycleStart(start => start + pausedFor);
      setIsPaused(false);
    }
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => setFrameSize({ width: frame.clientWidth, height: frame.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || isPaused || total < 2) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const elapsed = Date.now() - cycleStart;
      if (elapsed >= SLIDE_MS) {
        setIndex(current => (current + 1) % total);
        setCycleStart(Date.now());
        setFadeOpacity(0);
      } else {
        setFadeOpacity(Math.max(0, Math.min(1, (elapsed - FADE_START_MS) / (SLIDE_MS - FADE_START_MS))));
      }
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [cycleStart, isPaused, reducedMotion, total]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHidden.current = true;
      } else if (wasHidden.current) {
        wasHidden.current = false;
        hoverActive.current = false;
        focusActive.current = false;
        pauseStarted.current = null;
        setIsPaused(false);
        setCycleStart(Date.now());
        setFadeOpacity(0);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const changeSlide = useCallback((next: number) => {
    if (total < 1) return;
    setIndex(((next % total) + total) % total);
    setCycleStart(Date.now());
    setFadeOpacity(0);
    pauseStarted.current = null;
    hoverActive.current = false;
    focusActive.current = false;
    setIsPaused(false);
  }, [total]);

  if (!total) return null;
  const currentIndex = ((index % total) + total) % total;
  const currentSlide = slides[currentIndex];

  return <section
    aria-label="Featured promotions"
    aria-roledescription="carousel"
    onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null; }}
    onTouchEnd={event => {
      const start = touchStart.current;
      touchStart.current = null;
      if (start === null) return;
      const delta = (event.changedTouches[0]?.clientX ?? start) - start;
      if (Math.abs(delta) > 45) changeSlide(currentIndex + (delta < 0 ? 1 : -1));
    }}
    className="mx-auto w-full max-w-[1440px] self-stretch px-2 py-3 sm:px-4 sm:py-5"
  >
    <div ref={frameRef} className="relative h-[560px] w-full overflow-hidden rounded-[1.5rem] bg-brand-walnut sm:h-[600px] sm:rounded-[2rem]">
      {slides.map((slide, slideIndex) => {
        const active = slideIndex === currentIndex;
        const product = products[slideIndex % Math.max(products.length, 1)];
        const Heading = slideIndex === 0 ? 'h1' : 'h2';
        const words = slide.headline.split(/(\s+)/);
        const letterCount = Math.max(Array.from(slide.headline.replace(/\s/g, '')).length - 1, 1);
        let letterPosition = 0;
        const animatedHeadline = words.map((word, wordIndex) => word.trim() ? <span key={`${word}-${wordIndex}`} className="inline-block whitespace-nowrap">{Array.from(word).map((letter, letterIndex) => {
          const delay = letterPosition++ / letterCount;
          return <span key={`${letterIndex}-${letter}`} className="hero-letter inline-block" style={{ animationDelay: `${delay}s` }}>{letter}</span>;
        })}</span> : <span key={`space-${wordIndex}`} className="whitespace-pre">{word}</span>);
        const subCopy = slide.subCopy.replace(/Free shipping on all orders\.?/i, 'Shipping is available on orders above ₹10,000.');

        return <div key={slideIndex} aria-hidden={!active} className="absolute inset-0" style={{ opacity: active ? 1 : 0, pointerEvents: active ? 'auto' : 'none' }}>
          <picture className="absolute inset-0 block h-full w-full">
            <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
            <img src={slide.desktopImage} alt={active ? slide.desktopImageAlt : ''} loading="eager" fetchPriority={slideIndex === 0 ? 'high' : 'auto'} decoding="async" className="h-full w-full object-cover" style={{ objectPosition: `${slide.objectPosition.x}% ${slide.objectPosition.y}%` }} />
          </picture>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-brand-walnut/80 via-brand-walnut/50 to-transparent" aria-hidden="true" />

          <div role="group" aria-label="Shop items in this photo" className="pointer-events-none absolute inset-0 z-[15]">
            {slide.hotspots.map(hotspot => {
              const scale = frameSize.width && frameSize.height ? Math.max(frameSize.width / slide.imageWidth, frameSize.height / slide.imageHeight) : 0;
              const renderedWidth = slide.imageWidth * scale;
              const renderedHeight = slide.imageHeight * scale;
              const left = frameSize.width ? ((frameSize.width - renderedWidth) * hotspotPosition(slide.objectPosition.x) + renderedWidth * hotspot.x / 100) / frameSize.width * 100 : hotspot.x;
              const top = frameSize.height ? ((frameSize.height - renderedHeight) * hotspotPosition(slide.objectPosition.y) + renderedHeight * hotspot.y / 100) / frameSize.height * 100 : hotspot.y;
              const setHover = (value: boolean) => { hoverActive.current = value; updatePauseState(); };
              const setFocus = (value: boolean) => { focusActive.current = value; updatePauseState(); };
              return <Link key={hotspot.href} href={hotspot.href} aria-label={`Shop ${hotspot.label}`} tabIndex={active ? 0 : -1} style={{ left: `${left}%`, top: `${top}%`, visibility: frameSize.width ? 'visible' : 'hidden' }} className="hero-hotspot pointer-events-auto" onMouseEnter={() => setHover(true)} onMouseLeave={event => { const next = event.relatedTarget; setHover(next instanceof Element && Boolean(next.closest('.hero-hotspot'))); }} onFocus={() => setFocus(true)} onBlur={event => { const next = event.relatedTarget; setFocus(next instanceof Element && Boolean(next.closest('.hero-hotspot'))); }}>
                <span aria-hidden="true" className="hero-hotspot-dot" />
                <span className={`hero-hotspot-label hero-hotspot-label-${hotspot.labelSide}`}>{hotspot.label}</span>
              </Link>;
            })}
          </div>

          <div key={active ? `${slideIndex}-${currentIndex}` : `inactive-${slideIndex}`} className={`absolute inset-y-0 right-0 z-[1] flex w-[68%] max-w-[600px] flex-col items-end justify-start px-4 pb-28 pt-8 text-right text-white sm:px-8 lg:px-10 xl:px-14 ${slideIndex === 2 ? 'lg:w-[42%] lg:justify-start lg:pt-10' : 'lg:w-[48%] lg:justify-center lg:pt-8'}`}>
            <Heading aria-label={slide.headline} className="w-full text-[clamp(2rem,4vw,3.75rem)] font-bold uppercase leading-[1.05] tracking-wide"><span aria-hidden="true">{animatedHeadline}</span></Heading>
            <p style={{ animationDelay: '1.05s' }} className="hero-copy mt-4 max-w-lg text-base leading-relaxed text-white sm:text-lg">{subCopy}</p>
            <a href={slide.ctaHref} style={{ animationDelay: '1.3s' }} className="hero-copy mt-5 inline-flex h-11 items-center rounded-full bg-brand-accent px-6 text-sm font-semibold text-white hover:opacity-90">{slide.cta}</a>
          </div>

          {product && <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center sm:bottom-6"><Link href={`/products/${product.slug}`} className="hero-product relative flex w-[min(285px,calc(100vw-2rem))] items-center gap-3 rounded-2xl border border-brand-border bg-brand-bg/95 p-2 text-left shadow-lg">
            <img src={product.imageRef} alt="" loading="eager" className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20" />
            <span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-wide text-brand-sage">Featured product</span><span className="mt-0.5 block line-clamp-2 text-sm font-bold leading-snug text-brand-walnut">{product.title}</span><span className="mt-1 block text-xs font-semibold text-brand-accent">{formatINR(product.salePrice ?? product.price)} · View product</span></span>
          </Link></div>}
        </div>;
      })}
      <div className="pointer-events-none absolute inset-0 z-20 bg-brand-cream" style={{ opacity: fadeOpacity }} aria-hidden="true" />
    </div>
    <p className="sr-only" aria-live="polite">Slide {currentIndex + 1} of {total}: {currentSlide.headline}</p>
  </section>;
}
