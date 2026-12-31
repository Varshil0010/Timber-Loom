/**
 * Home page — full section assembly (plan §4.1–§4.17).
 *
 * Server Component: navigation, category tiles and every product grid are
 * fetched here through the cached query layer (SQL Server when available,
 * JSON fallback otherwise) and passed down as serializable props. The hero
 * first slide renders the page <h1>.
 */
import CategoryTiles from '@/components/home/CategoryTiles';
import BlogCards from '@/components/home/BlogCards';
import CollectionBanner from '@/components/home/CollectionBanner';
import CuratedCollection from '@/components/home/CuratedCollection';
import FaqAccordion from '@/components/home/FaqAccordion';
import HeroSlider from '@/components/home/HeroSlider';
import InstagramGrid from '@/components/home/InstagramGrid';
import ProductSection from '@/components/home/ProductSection';
import SeasonalSale from '@/components/home/SeasonalSale';
import ServiceBadges from '@/components/home/ServiceBadges';
import SetBanners from '@/components/home/SetBanners';
import Testimonials from '@/components/home/Testimonials';
import TopPicks from '@/components/home/TopPicks';

import heroSlidesData from '@/data/hero-slides.json';
import siteData from '@/data/site.json';
import { getCategoryTiles } from '@/lib/queries/categories';
import {
  getBestSellers,
  getCuratedProducts,
  getFeaturedProducts,
  getNewArrivals,
  getTopPicks,
} from '@/lib/queries/products';
import type { HeroSlide, SiteConfig } from '@/lib/types';
import { connection } from 'next/server';
import { Suspense } from 'react';

const slides = heroSlidesData as HeroSlide[];
const site = siteData as SiteConfig;

export default function HomePage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-brand-bg" aria-label="Loading Timber & Loom" />}>
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent() {
  await connection();
  const [
    tiles,
    featured,
    curated,
    bestSellers,
    newArrivals,
    topPicks,
  ] = await Promise.all([
    getCategoryTiles(),
    getFeaturedProducts(),
    getCuratedProducts(),
    getBestSellers(8),
    getNewArrivals(8),
    getTopPicks(),
  ]);

  return (
    <>
      <main className="flex flex-1 flex-col">
        <HeroSlider slides={slides} products={[...featured, ...bestSellers]} />

        <SeasonalSale products={featured} />

        <CuratedCollection products={curated} />

        <CategoryTiles tiles={tiles} />

        <CollectionBanner />

        <ProductSection eyebrow="Customer Favourites" heading="Best Sellers" products={bestSellers} />

        <ProductSection eyebrow="Just Landed" heading="New Arrivals" products={newArrivals} />

        <Testimonials />

        <SetBanners />

        <TopPicks products={topPicks} />

        <InstagramGrid />

        <BlogCards />

        <ServiceBadges />

        <FaqAccordion items={site.faq} />
      </main>

    </>
  );
}
