import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "*",
          "Googlebot",
          "Bingbot",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
        ],
        allow: ["/"],
        disallow: [
          "/api/internal/",
          "/admin/",
          "/_next/",
        ],
      },
    ],
    sitemap: "https://avorlio.com/sitemap.xml",
  };
}
