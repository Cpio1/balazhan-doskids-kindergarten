import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true → статическая сборка (output: "export") в папку `out`
 * для GitHub Pages с собственным доменом https://doskids.edu.kz/.
 * Без переменной — обычный режим Next.js для локальной разработки.
 *
 * Сайт открывается с корня домена, поэтому basePath пустой.
 * Если когда-нибудь понадобится публикация в подкаталоге
 * (https://cpio1.github.io/balazhan-doskids-kindergarten/), задайте при сборке
 * BASE_PATH=/balazhan-doskids-kindergarten.
 */
const isGithubPages = process.env.GITHUB_PAGES === "true";
const productionUrl = "https://doskids.edu.kz";
const basePath = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(isGithubPages
    ? {
        output: "export" as const,
        ...(basePath ? { basePath } : {}),
        trailingSlash: true,
      }
    : {}),
  env: {
    // next/image и обычные <a> не добавляют basePath к файлам из public —
    // делаем это сами через withBasePath() (src/lib/paths.ts).
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ?? (isGithubPages ? productionUrl : ""),
  },
  images: {
    // На GitHub Pages нет сервера оптимизации изображений: next/image берёт
    // заранее созданные WebP-копии (scripts/media-manifest.mjs) через свой загрузчик.
    // Локально (next dev / next start) работает стандартная оптимизация Next.js.
    ...(isGithubPages ? { loader: "custom" as const, loaderFile: "./src/lib/image-loader.ts" } : {}),
    // AVIF для поддерживающих браузеров, иначе WebP
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1600],
    imageSizes: [96, 160, 256, 320, 420],
    minimumCacheTTL: 60 * 60 * 24 * 30,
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
