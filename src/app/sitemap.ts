import type { MetadataRoute } from "next";
import { getPublishedMinistries } from "@/lib/content";
import { absolute } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ministries = await getPublishedMinistries();
  const paths = [
    "/", "/about", "/about/beliefs", "/ministries",
    ...ministries.map((m) => `/ministries/${m.slug}`),
    "/events", "/media", "/prayer", "/serve", "/giving", "/visit", "/year-in-review", "/faq", "/next-steps",
  ];
  return paths.map((path) => ({
    url: absolute(path),
    changeFrequency: path === "/" || path === "/events" || path === "/media" ? "daily" : "weekly",
    priority: path === "/" ? 1 : path === "/visit" ? 0.9 : 0.7,
  }));
}
