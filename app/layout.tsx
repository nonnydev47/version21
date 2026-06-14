import type { Metadata } from "next";
import "./globals.css";
import { NProgressProvider } from "@/components/custom-ui/n-progress";
import { ThemeProvider } from "@/components/custom-ui/providers/themeProvider";
import { Toaster } from "@/components/ui/sonner";
import Script from "next/script";
import { playfair, inter, instrument } from "@/lib/fonts";
import { Suspense } from "react";
import LoadingPage from "./loadingPage";
import { TooltipProvider } from "@/components/ui/tooltip";

export const metadata: Metadata = {
  title: {
    default: "MarketBlack | The Global Commerce Ecosystem Powered by Circles",
    template: "%s | MarketBlack",
  },
  alternates: {
    canonical: "https://marketblack.ng",
    languages: { "en-NG": "/en", "fr": "/fr" },
  },
  description:
    "MarketBlack is the global commerce ecosystem powered by Circles - a platform dedicated to connecting influencers, creators, brands, and shoppers worldwide.",
  keywords: [
    "MarketBlack",
    "commerce ecosystem",
    "influencer marketplace",
    "social commerce",
    "Africa e-commerce",
    "global marketplace",
    "circles",
    "digital commerce",
    "Buy",
    "upsell",
    "resell",
  ],
  metadataBase: new URL("https://marketblack.ng"),
  openGraph: {
    locale: "en_NG",
    title: "MarketBlack | The Global Commerce Ecosystem",
    description:
      "Join MarketBlack - a global influencer-driven digital commerce ecosystem powered by Circles.",
    url: "https://marketblack.ng",
    siteName: "MarketBlack",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MarketBlack Open Graph Image",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MarketBlack",
    description:
      "MarketBlack is the global commerce ecosystem powered by Circles.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-32x32.png",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

const WEBPUSHR_QUEUE = "window.webpushr=window.webpushr||function(){(window.webpushr.q=window.webpushr.q||[]).push(arguments)};webpushr('setup',{'key':'BMeulAksK3eTh5JlcGmH_BVgp66o2_qazfn2UXOuaaEpTWX1YNZN3y-lvtpIVsyjXg_zr27Dx35K_Kl5o1URnRk'});";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="structured-data"
          strategy="afterInteractive"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "MarketBlack",
              url: "https://marketblack.ng",
              logo: "https://marketblack.ng/og-image.png",
              sameAs: [
                "https://x.com/marketblack",
                "https://instagram.com/marketblack",
              ],
            }),
          }}
        />
      </head>

      <body
        className={`${inter.variable} ${instrument.variable} ${playfair.variable} antialiased overflow-x-hidden`}
      >
        <NProgressProvider />
        <ThemeProvider
          attribute="class"
          defaultTheme="ourWhite"
          themes={["dark", "ourWhite"]}
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={<LoadingPage />}>
            <main className="relative z-10">
              <TooltipProvider>{children}</TooltipProvider>
            </main>
          </Suspense>
        </ThemeProvider>

        <Toaster richColors position="top-right" />

        <Script
          id="webpushr-queue"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: WEBPUSHR_QUEUE }}
        />

        <Script
          id="webpushr-sdk"
          src="https://cdn.webpushr.com/app.min.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}