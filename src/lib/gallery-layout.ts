import type { Photo } from "@/lib/media";

/**
 * Раскладки галереи. Строятся автоматически для любого числа фото
 * без «дыр» в сетке. Фото не растягиваются: в плитке — object-cover
 * (аккуратная обрезка краёв), целиком — в полноэкранном просмотре.
 */

const isLandscape = (p: Photo) => p.width > p.height;

/** Очереди портретных и горизонтальных фото с сохранением порядка. */
function queues(photos: Photo[]) {
  const order = new Map(photos.map((p, i) => [p, i]));
  const portrait = photos.filter((p) => !isLandscape(p));
  const landscape = photos.filter(isLandscape);
  let taken = 0;
  return {
    get size() {
      return portrait.length + landscape.length;
    },
    /**
     * Есть горизонтальное фото, до которого «дошла очередь» в ближайших
     * `within` позициях — так фото идут примерно в порядке имён файлов.
     */
    landscapeDue: (within: number) => landscape.length > 0 && order.get(landscape[0])! < taken + within,
    /** Берём фото подходящей ориентации, а если таких нет — любое. */
    take(wantLandscape: boolean): Photo {
      const [a, b] = wantLandscape ? [landscape, portrait] : [portrait, landscape];
      taken++;
      return (a.length ? a : b).shift()!;
    },
  };
}

/* ───────────── Планшет и компьютер: сетка 4 колонки ─────────────
 * Единица высоты: обычная плитка 1×2 имеет пропорцию 5:6 (TILE_RATIO).
 *   big    — 2 колонки × 4 ряда (≈5:6, крупное фото)
 *   wide   — 2 колонки × 2 ряда (≈5:3, для горизонтальных фото)
 *   single — 1 колонка × 2 ряда (5:6)
 * Блоки по 4 ряда: крупное фото слева/справа (чередуются) + 4 маленьких
 * или 1 горизонтальное + 2 маленьких.
 */
export type DesktopKind = "big" | "wide" | "single";
export type DesktopTile = {
  photo: Photo;
  kind: DesktopKind;
  col: number;
  row: number;
  /** Номер блока — для кнопки «Показать ещё». */
  band: number;
};

export const DESKTOP_COLS = 4;
/** Высота обычной плитки относительно её ширины. */
export const TILE_RATIO = 1.2;
export const desktopSpan: Record<DesktopKind, { cols: number; rows: number }> = {
  big: { cols: 2, rows: 4 },
  wide: { cols: 2, rows: 2 },
  single: { cols: 1, rows: 2 },
};

export function desktopLayout(photos: Photo[]): DesktopTile[] {
  const q = queues(photos);
  const tiles: DesktopTile[] = [];
  let row = 1;
  let band = 0;
  const put = (kind: DesktopKind, col: number, r: number) =>
    tiles.push({ photo: q.take(kind === "wide"), kind, col, row: r, band });

  while (q.size > 0) {
    const n = q.size;
    if (n === 1) {
      put("big", 2, row); // одно фото — по центру
      break;
    }
    if (n === 4 && q.landscapeDue(4)) {
      // крупное + горизонтальное + 2 маленьких = ровно 4 фото
      const bigLeft = band % 2 === 0;
      const side = bigLeft ? 3 : 1;
      put("big", bigLeft ? 1 : 3, row);
      put("wide", side, row);
      put("single", side, row + 2);
      put("single", side + 1, row + 2);
      break;
    }
    if (n <= 4) {
      // последний ряд
      if (n === 4) [1, 2, 3, 4].forEach((c) => put("single", c, row));
      else if (n === 3) {
        put("wide", 1, row);
        put("single", 3, row);
        put("single", 4, row);
      } else {
        put("wide", 1, row);
        put("wide", 3, row);
      }
      break;
    }
    if (n === 6) {
      // 6 фото: две «ступеньки» из горизонтального и двух маленьких
      put("wide", 1, row);
      put("single", 3, row);
      put("single", 4, row);
      put("single", 1, row + 2);
      put("single", 2, row + 2);
      put("wide", 3, row + 2);
    } else {
      const bigLeft = band % 2 === 0;
      const side = bigLeft ? 3 : 1;
      put("big", bigLeft ? 1 : 3, row);
      if (q.landscapeDue(5) && n - 4 !== 1) {
        put("wide", side, row);
      } else {
        put("single", side, row);
        put("single", side + 1, row);
      }
      put("single", side, row + 2);
      put("single", side + 1, row + 2);
    }
    row += 4;
    band++;
  }
  return tiles;
}

/* ───────────── Телефон: 2 колонки без горизонтальной прокрутки ─────────────
 *   full — на всю ширину (портрет 4:5, горизонтальное 4:3), каждый 3-й ряд
 *   half — половина ширины (3:4), по два в ряд
 */
export type MobileTile = { photo: Photo; full: boolean; row: number };

export function mobileLayout(photos: Photo[]): MobileTile[] {
  const rest = [...photos];
  const tiles: MobileTile[] = [];
  let row = 0;
  while (rest.length) {
    const first = rest[0];
    const pairIdx = rest.findIndex((p, i) => i > 0 && !isLandscape(p));
    if (row % 3 === 0 || isLandscape(first) || pairIdx === -1) {
      tiles.push({ photo: rest.shift()!, full: true, row });
    } else {
      const [second] = rest.splice(pairIdx, 1);
      rest.shift();
      tiles.push({ photo: first, full: false, row }, { photo: second, full: false, row });
    }
    row++;
  }
  return tiles;
}
