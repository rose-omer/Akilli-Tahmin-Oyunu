import type { NextConfig } from "next";

// PAGES_BUILD=1: GitHub Pages için statik sürüm. Oyun tarayıcıda koşar (lib/browser/actions.ts),
// yalnız *.pages.tsx rota dosyaları derlenir; /yonetim ve veritabanı yoktur.
const pagesBuild = process.env.PAGES_BUILD === "1";

const pagesConfig: NextConfig = {
  output: "export",
  basePath: "/Akilli-Tahmin-Oyunu",
  trailingSlash: true,
  pageExtensions: ["pages.tsx"],
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_SERVERLESS: "1" },
  turbopack: {
    resolveAlias: { "@/app/actions": "./lib/browser/actions.ts" },
  },
};

const serverConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default pagesBuild ? pagesConfig : serverConfig;
