import type { NextConfig } from "next";

/**
 * Jika NEXT_PUBLIC_API_BASE_URL dibiarkan kosong dan API_PROXY_TARGET diisi,
 * semua request ke /api/* diteruskan ke backend Go (menghindari masalah CORS
 * saat pengembangan lokal). Contoh: API_PROXY_TARGET=http://localhost:8080
 */
const proxyTarget = process.env.API_PROXY_TARGET;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    if (!proxyTarget) return [];
    return [{ source: "/api/:path*", destination: `${proxyTarget}/api/:path*` }];
  },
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
