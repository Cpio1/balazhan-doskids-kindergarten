import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true → статическая сборка для GitHub Pages
 * (https://cpio1.github.io/balazhan-doskids-kindergarten/) в папку `out`.
 * Без переменной — обычный режим Next.js для локальной разработки.
 */
const isGithubPages = process.env.GITHUB_PAGES === "true";
const repoBasePath = "/balazhan-doskids-kindergarten";
const basePath = isGithubPages ? repoBasePath : "";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(isGithubPages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
      }
    : {}),
  env: {
    // next/image и обычные <a> не добавляют basePath к файлам из public —
    // делаем это сами через withBasePath() (src/lib/paths.ts).
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ?? (isGithubPages ? `https://cpio1.github.io${repoBasePath}` : ""),
  },
  images: {
    // На GitHub Pages нет сервера оптимизации изображений
    unoptimized: isGithubPages,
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
