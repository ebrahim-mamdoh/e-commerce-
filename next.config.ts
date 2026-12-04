import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : "emfndynrwsmhdjaacxsk.supabase.co";

const nextConfig: NextConfig = {
  // Cache Components is intentionally off: pages use classic ISR (`revalidate`)
  // plus on-demand `revalidatePath` from admin actions.
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }],
  },
  poweredByHeader: false,
  // Open Graph image routes read their fonts and catalogue illustrations from disk.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./src/lib/og/fonts/*.ttf"],
    // Home page inlines its first hero illustration (src/lib/inline-svg.ts).
    "/": ["./public/catalog/*.svg"],
    "/**/opengraph-image": ["./src/lib/og/fonts/*.ttf", "./public/catalog/**"],
    "/og/**": ["./src/lib/og/fonts/*.ttf", "./public/catalog/**"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/catalog/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
