import type { NextConfig } from "next";

/**
 * Request /api/* TIDAK lagi diteruskan lewat rewrites() di sini, melainkan oleh
 * src/proxy.ts. Proxy perlu menyisipkan header X-API-Key dari env server-only
 * API_KEY, sedangkan rewrites() tidak bisa menambah header ke request upstream.
 */
const nextConfig: NextConfig = {
  // Build mandiri (server.js + dependensi minimal) untuk image Docker.
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
