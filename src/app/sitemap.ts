import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/about",
    "/about/beliefs",
    "/ministries",
    "/ministries/summit-kids",
    "/ministries/core-youth",
    "/ministries/life-groups",
    "/ministries/womens-fellowship",
    "/ministries/mens-fellowship",
    "/events",
    "/media",
    "/prayer",
    "/serve",
    "/giving",
    "/visit",
    "/year-in-review",
    "/faq",
    "/next-steps",
  ];
  return paths.map((path) => ({
    url: `https://www.thesummitnj.org${path || "/"}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));
}
