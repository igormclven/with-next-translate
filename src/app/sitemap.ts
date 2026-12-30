import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  return getSitemapEntries();
}
