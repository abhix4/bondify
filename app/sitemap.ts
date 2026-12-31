import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastMod = new Date("2026-01-10");

  return [
    // Core pages
    {
      url: "https://bondify.art/videos",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://bondify.art/weddings",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://bondify.art/templates",
      lastModified: lastMod,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://bondify.art/",
      lastModified: lastMod,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: "https://bondify.art/create",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://bondify.art/pricing",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://bondify.art/vision",
      lastModified: lastMod,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: "https://bondify.art/contact-us",
      lastModified: lastMod,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: "https://bondify.art/refund-policy",
      lastModified: lastMod,
      changeFrequency: "yearly",
      priority: 0.2,
    },

    // Blog index
    {
      url: "https://bondify.art/blogs",
      lastModified: lastMod,
      changeFrequency: "weekly",
      priority: 0.7,
    },

    // Blog articles
    {
      url: "https://bondify.art/biodata-for-marriage",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://bondify.art/biodata-for-marriage-format",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://bondify.art/how-to-create-marriage-biodata",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://bondify.art/dos-and-donts-of-marriage-biodata",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://bondify.art/marriage-biodata-as-art",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: "https://bondify.art/free-vs-paid-biodata-templates",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: "https://bondify.art/free-marriage-biodata-templates",
      lastModified: lastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
