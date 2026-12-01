/**
 * Компактная галерея: сразу видна небольшая подборка, которая вместе
 * с заголовком и кнопкой помещается в один экран (высота рядов считается
 * от 100dvh — см. утилиту `gallery-grid` в globals.css). Остальные фото —
 * по кнопке «Показать ещё» и в полноэкранном просмотре (листаются все).
 *
 * Телефон:           2 колонки × 3 ряда = 6 фото.
 * Планшет/компьютер: 4 колонки × 2 ряда — первое фото крупное (2×2) + 4 = 5 фото.
 *
 * Фото не растягиваются: в плитке — object-cover (аккуратная обрезка краёв),
 * целиком — в полноэкранном просмотре.
 */
export const MOBILE_VISIBLE = 6;
export const DESKTOP_VISIBLE = 5;

/**
 * Классы видимости плитки до нажатия «Показать ещё»:
 * "" — видна везде, "sm:hidden" — только на телефоне,
 * "hidden sm:block" — только на планшете/компьютере, "hidden" — скрыта.
 */
export function tileVisibility(index: number, expanded: boolean): string {
  if (expanded) return "";
  const onMobile = index < MOBILE_VISIBLE;
  const onDesktop = index < DESKTOP_VISIBLE;
  if (onMobile && onDesktop) return "";
  if (onMobile) return "sm:hidden";
  if (onDesktop) return "hidden sm:block";
  return "hidden";
}

export const hiddenCount = (total: number) => ({
  mobile: Math.max(0, total - MOBILE_VISIBLE),
  desktop: Math.max(0, total - DESKTOP_VISIBLE),
});
