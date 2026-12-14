import type { MetadataRoute } from 'next';
import { STORY_DATA } from '@/lib/storyData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || 'https://beanvoyage-univroyal.vercel.app';

  const staticRoutes = [
    '',
    '/catalog',
    '/quiz',
    '/api-docs',
    '/auth/login',
    '/auth/register',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date('2026-12-14'),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  const storyRoutes = Object.keys(STORY_DATA).map((id) => ({
    url: `${baseUrl}/story/${id}`,
    lastModified: new Date('2026-12-14'),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...storyRoutes];
}
