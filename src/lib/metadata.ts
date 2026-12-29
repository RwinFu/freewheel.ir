import type { Metadata } from "next";
import { SITE } from "@/content/site";

export function pageUrl(path: string) {
  const slash = process.env.NEXT_PUBLIC_STATIC_SITE === "1" && path !== "/" ? "/" : "";
  return SITE.url + path + slash;
}

export function pageMetadata({
  title, description, path, article = false, publishedTime,
}: {
  title: string;
  description: string;
  path: string;
  article?: boolean;
  publishedTime?: string;
}): Metadata {
  const url = pageUrl(path);
  const social = {
    title,
    description,
    images: [SITE.url + "/opengraph-image"],
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...social,
      url,
      locale: SITE.locale,
      siteName: SITE.name,
      ...(article ? { type: "article" as const, publishedTime } : { type: "website" as const }),
    },
    twitter: { ...social, card: "summary_large_image" },
  };
}
