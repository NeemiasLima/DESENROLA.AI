import type { NextConfig } from "next";

/** PREVIA=1 gera uma cópia estática em ./out, usada só para aprovação visual. */
const previa = process.env.PREVIA === "1";

const seguranca = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  images: { formats: ["image/avif", "image/webp"], unoptimized: previa },
  // Imagens do painel vão até 4 MB (o limite de várias hospedagens é 4,5 MB).
  experimental: { serverActions: { bodySizeLimit: "4.4mb" } },
  ...(previa
    ? { output: "export" as const, assetPrefix: "." }
    : {
        headers: async () => [
          { source: "/:caminho*", headers: seguranca },
          { source: "/admin/:caminho*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
        ],
      }),
};

export default nextConfig;
