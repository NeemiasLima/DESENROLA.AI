import type { NextConfig } from "next";

/** PREVIA=1 gera uma cópia estática em ./out, usada só para aprovação visual. */
const previa = process.env.PREVIA === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  images: { formats: ["image/avif", "image/webp"], unoptimized: previa },
  ...(previa && { output: "export" as const, assetPrefix: "." }),
};

export default nextConfig;
