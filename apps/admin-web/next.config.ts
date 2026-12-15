import type { NextConfig } from "next";

const apiBase = (process.env.API_BASE_URL ?? "http://127.0.0.1:4000/api/v1").replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The browser calls /api/v1 on this site. Next forwards it to the API,
  // so the session cookie stays on one host.
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${apiBase}/:path*` }];
  },
};

export default nextConfig;
