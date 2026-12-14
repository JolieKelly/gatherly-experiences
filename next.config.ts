import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Lets headless checks load dev resources via 127.0.0.1 as well as localhost.
  allowedDevOrigins: ["127.0.0.1"],
  // Shared preview links (GATHERLY_PREVIEW=1): tell every crawler not to index anything.
  async headers() {
    if (process.env.GATHERLY_PREVIEW !== "1") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  turbopack: {
    // This project sits inside a folder that has its own package-lock.json (the
    // globe animation project). Pin the root so Next.js never reaches up into it.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
