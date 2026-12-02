import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/:lang(sq|en)/dyqani/:path*", destination: "/:lang", permanent: false },
      { source: "/:lang(sq|en)/klubi/drejtimi", destination: "/:lang/klubi", permanent: true },
    ];
  },
  experimental: {
    // Admin uploads (photos are shrunk in the browser first). Vercel accepts request bodies up to 4.5 MB.
    serverActions: { bodySizeLimit: "4.4mb" },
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
