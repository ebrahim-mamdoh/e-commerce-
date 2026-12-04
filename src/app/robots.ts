import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/supabase/env";

const PRIVATE = ["/admin", "/account", "/checkout", "/cart", "/wishlist", "/compare", "/api/", "/login", "/register"];

/** AI answer / search crawlers are welcome on public catalogue pages (GEO). */
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: ["/", "/llms.txt"], disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
