// lib/seo.ts
import type { Metadata } from 'next';

type SEOOptions = {
  title: string;
  description: string;
  image?: string;
  pathname?: string;
};

const baseUrl = 'https://marketblack.com';
const defaultImage = '/og-image.jpg';

export function generateSEO({
  title,
  description,
  image = defaultImage,
  pathname = '/',
}: SEOOptions): Metadata {
  const fullUrl = `${baseUrl}${pathname}`;
  const imageUrl = `${baseUrl}${image}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: 'MarketBlack',
      images: [{ url: imageUrl, width: 1200, height: 630 }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    metadataBase: new URL(baseUrl),
  };
}
