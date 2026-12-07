import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    scrollRestoration: false,
  },
  async redirects() {
    return [{ source: "/landing", destination: "/", permanent: false }];
  },
};

export default nextConfig;
