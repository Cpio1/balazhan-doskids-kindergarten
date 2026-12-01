import manifest from "@/generated/media.json";
import { withBasePath } from "@/lib/paths";

/**
 * Фотографии берутся автоматически из папок public/hero и public/gallery
 * (список формирует scripts/media-manifest.mjs перед dev/build).
 * Главное фото: public/hero/main-page.jpg (или первый файл в public/hero).
 *
 * `src` уже содержит basePath (для GitHub Pages) — компоненты используют его как есть.
 */
export type Photo = {
  name: string;
  src: string;
  width: number;
  height: number;
  /** Крошечная размытая копия (data:URL) — показывается, пока грузится фото. */
  blur?: string;
};

const withPrefix = ({ name, src, width, height, blur }: Photo): Photo => ({
  name,
  src: withBasePath(src),
  width,
  height,
  blur,
});

const hero = manifest.hero as Photo | null;
export const heroPhoto = hero ? withPrefix(hero) : null;
export const galleryPhotos = (manifest.gallery as Photo[]).map(withPrefix);
