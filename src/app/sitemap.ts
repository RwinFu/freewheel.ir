import type { MetadataRoute } from "next";

import { APPLICATIONS } from "@/content/applications";
import { ARTICLES } from "@/content/articles";
import { BRANDS } from "@/content/brands";
import { RINGSPANN_SERIES } from "@/content/ringspann";
import { pageUrl } from "@/lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: pageUrl(`/`), changeFrequency: "monthly", priority: 1 },
    { url: pageUrl(`/ringspann`), changeFrequency: "monthly", priority: 0.9 },
    { url: pageUrl(`/brands`), changeFrequency: "monthly", priority: 0.8 },
    {
      url: pageUrl(`/applications`),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: pageUrl(`/articles`), changeFrequency: "monthly", priority: 0.8 },
    { url: pageUrl(`/media`), changeFrequency: "monthly", priority: 0.6 },
    { url: pageUrl(`/about`), changeFrequency: "yearly", priority: 0.5 },
    { url: pageUrl(`/contact`), changeFrequency: "yearly", priority: 0.6 },
  ];

  return [
    ...staticRoutes,
    ...RINGSPANN_SERIES.map((series) => ({
      url: pageUrl(`/ringspann/${series.slug}`),
      changeFrequency: "monthly" as const,
      priority: series.slug === "fgr-r" ? 0.95 : 0.75,
    })),
    ...BRANDS.map((brand) => ({
      url: pageUrl(`/brands/${brand.slug}`),
      changeFrequency: "monthly" as const,
      priority: brand.slug === "ringspann" ? 0.85 : 0.6,
    })),
    ...APPLICATIONS.map((application) => ({
      url: pageUrl(`/applications/${application.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...ARTICLES.map((article) => ({
      url: pageUrl(`/articles/${article.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
