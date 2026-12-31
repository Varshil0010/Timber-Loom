'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import testimonialsData from '@/data/testimonials.json';
import type { Testimonial } from '@/lib/types';

const testimonials = testimonialsData as Testimonial[];

function Stars({ rating }: { rating: number }) {
  return <p className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map(number => <span key={number} aria-hidden="true" className={number <= rating ? 'text-brand-accent' : 'text-brand-border'}>★</span>)}
  </p>;
}

export default function Testimonials() {
  const [position, setPosition] = useState(1);
  const [paused, setPaused] = useState(false);
  const [transitioning, setTransitioning] = useState(true);
  const [viewport, setViewport] = useState({ width: 1200, step: 400, baseline: 600 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const moving = useRef(false);

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      if (width < 640) setViewport({ width, step: width * 0.9, baseline: width / 2 });
      else if (width < 1024) setViewport({ width, step: width / 2, baseline: width / 4 });
      else setViewport({ width, step: 400, baseline: width / 2 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const move = useCallback((direction: -1 | 1) => {
    if (moving.current || testimonials.length < 2) return;
    moving.current = true;
    setPosition(current => current + direction);
  }, []);

  useEffect(() => {
    if (paused || testimonials.length < 2) return;
    const timer = window.setInterval(() => move(1), 4000);
    return () => window.clearInterval(timer);
  }, [move, paused]);

  useEffect(() => {
    if (transitioning) return;
    const frame = window.requestAnimationFrame(() => setTransitioning(true));
    return () => window.cancelAnimationFrame(frame);
  }, [transitioning]);

  if (!testimonials.length) return null;
  const cards = [
    { story: testimonials[testimonials.length - 1], key: `clone-last-${testimonials[testimonials.length - 1].id}` },
    ...testimonials.map(story => ({ story, key: `story-${story.id}` })),
    { story: testimonials[0], key: `clone-first-${testimonials[0].id}` },
  ];
  const translate = viewport.baseline - position * viewport.step - viewport.step / 2;

  const finishMove = (event: React.TransitionEvent<HTMLUListElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return;
    moving.current = false;
    if (position === 0) {
      setTransitioning(false);
      setPosition(testimonials.length);
    } else if (position === testimonials.length + 1) {
      setTransitioning(false);
      setPosition(1);
    }
  };

  return <section className="w-full px-4 py-12 md:px-6">
    <div className="mx-auto w-full max-w-[1240px]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">Real Homes, Real Stories</p>
      <h2 className="mt-1 text-2xl font-bold text-brand-walnut md:text-3xl">Customer Stories</h2>
      <div ref={viewportRef} className="mt-7 w-full overflow-x-clip" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <ul onTransitionEnd={finishMove} style={{ transform: `translateX(${translate}px)`, transition: transitioning ? 'transform 700ms ease' : 'none' }} className="flex w-max items-stretch">
          {cards.map(({ story, key }, cardIndex) => {
            const active = cardIndex === position;
            const sideWidth = viewport.width < 640 ? viewport.step : viewport.width < 1024 ? viewport.step : 360;
            const cardWidth = viewport.width >= 1024 && active ? 440 : sideWidth;
            return <li key={key} style={{ width: viewport.step }} aria-current={active && cardIndex > 0 && cardIndex < cards.length - 1 ? 'true' : undefined} className="flex shrink-0 justify-center">
              <figure style={{ width: cardWidth }} className={`flex min-h-[320px] flex-col gap-3 rounded-2xl border border-brand-border bg-white p-5 transition-[opacity,transform,width] duration-700 ease-in-out sm:p-6 ${active ? 'scale-100 opacity-100' : 'scale-[.97] opacity-65'}`}>
                <Stars rating={story.rating} />
                <blockquote className="flex-1 text-sm leading-relaxed text-brand-walnut/90">“{story.quote}”</blockquote>
                <figcaption className="flex items-center gap-3 pt-2">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-cream text-xs font-semibold text-brand-walnut">{story.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('')}</span>
                  <span className="flex min-w-0 flex-col"><span className="text-sm font-semibold text-brand-walnut">{story.name}</span><span className="text-xs text-brand-sage">{story.role}</span></span>
                </figcaption>
              </figure>
            </li>;
          })}
        </ul>
      </div>
      <div className="mt-5 flex justify-center gap-3">
        <button type="button" aria-label="Previous customer story" onClick={() => move(-1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-brand-cream text-brand-walnut hover:bg-white">‹</button>
        <button type="button" aria-label="Next customer story" onClick={() => move(1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-brand-cream text-brand-walnut hover:bg-white">›</button>
      </div>
    </div>
  </section>;
}
