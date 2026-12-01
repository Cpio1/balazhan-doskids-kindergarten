/**
 * Префикс публикации (basePath). Для https://doskids.edu.kz/ и локально — "".
 * Задаётся в next.config.ts (переменная BASE_PATH при сборке).
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Добавляет basePath к локальному пути из public ("/gallery/1.jpg").
 * Внешние ссылки, протокольные ("//…"), data:/blob: и уже префиксованные
 * пути возвращаются без изменений — двойного префикса не бывает.
 */
export function withBasePath(src: string): string {
  if (!basePath || !src.startsWith("/") || src.startsWith("//")) return src;
  if (src === basePath || src.startsWith(`${basePath}/`)) return src;
  return `${basePath}${src}`;
}

/**
 * Публичный адрес сайта (для canonical, Open Graph, sitemap, robots).
 * Всегда без завершающего «/».
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");
