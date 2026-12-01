import manifest from "@/generated/media.json";

/**
 * Загрузчик next/image для статической сборки (GitHub Pages).
 * Сервера оптимизации там нет, поэтому вместо /_next/image отдаём
 * заранее созданные WebP-копии (scripts/media-manifest.mjs → public/media).
 * Для каждой запрошенной ширины берётся ближайшая копия не меньше неё.
 * Файлы, которых нет в манифесте, отдаются как есть.
 */
type Variant = { w: number; src: string };
type Entry = { src: string; variants?: Variant[] };

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const byPath = new Map<string, Variant[]>();
for (const e of [manifest.hero, ...manifest.gallery] as (Entry | null)[]) {
  if (e?.variants?.length) byPath.set(e.src, [...e.variants].sort((a, b) => a.w - b.w));
}

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const key = basePath && src.startsWith(`${basePath}/`) ? src.slice(basePath.length) : src;
  const variants = byPath.get(key);
  if (!variants) return src;
  const pick = variants.find((v) => v.w >= width) ?? variants[variants.length - 1];
  return `${basePath}${pick.src}`;
}
