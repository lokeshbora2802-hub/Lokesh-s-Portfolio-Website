import type { MetadataRoute } from 'next';
const origin = 'https://portfolio.lokeshbora.workers.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: origin, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 }];
}
