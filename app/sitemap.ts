import type { MetadataRoute } from "next";
import { pages, origin } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(pages).map((path) => ({ url: origin + path }));
}
