import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";

import CartProvider from "@/components/cart/CartContext";
import WishlistProvider from "@/components/wishlist/WishlistContext";
import TopBar from "@/components/layout/TopBar";
import SiteFrame from "@/components/layout/SiteFrame";
import InquiryModalProvider from "@/components/inquiry/InquiryModalContext";
import Footer from "@/components/layout/Footer";
import GoogleAnalyticsConsent from "@/components/analytics/GoogleAnalyticsConsent";
import { getCategoryTree } from "@/lib/queries/categories";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Timber & Loom — Furniture made for everyday living",
    template: "%s | Timber & Loom",
  },
  description:
    "Shop curated furniture and home décor at Timber & Loom. Quality pieces for every room, delivered across India.",
  keywords: ["furniture", "home décor", "sofas", "beds", "dining", "Timber and Loom"],
  metadataBase: new URL("https://timberandloom.in"),
};

async function SharedSiteShell({ children }: { children: ReactNode }) {
  await connection();
  const navItems = await getCategoryTree();
  return <>
    <TopBar />
    <SiteFrame navItems={navItems}>{children}</SiteFrame>
    <Footer />
  </>;
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const consentValue = gaId ? (await cookies()).get("tl_ga_consent")?.value : undefined;
  const initialConsent = consentValue === "accepted" ? "accepted" : consentValue === "rejected" ? "rejected" : "pending";
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        {/* Client cart state + drawer; the layout itself stays a Server Component. */}
        <CartProvider>
          <WishlistProvider>
            <InquiryModalProvider>
            <Suspense fallback={null}><GoogleAnalyticsConsent measurementId={gaId} initialConsent={initialConsent} /></Suspense>
            <Suspense fallback={<>{children}</>}>
              <SharedSiteShell>{children}</SharedSiteShell>
            </Suspense>
            </InquiryModalProvider>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
