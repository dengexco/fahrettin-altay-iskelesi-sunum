import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker imajı için bağımsız çıktı; yerelde "npm start" kullanılır
  output: process.env.STANDALONE ? "standalone" : undefined,
  // Geliştirme rozeti perdede görünmesin
  devIndicators: false,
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
};

export default nextConfig;
