import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Les photos produits viennent du CDN Decathlon (URLs présentes dans les JSON)
  images: {
    remotePatterns: [{ protocol: "https", hostname: "contents.mediadecathlon.com", pathname: "/**" }],
  },
};

export default nextConfig;
