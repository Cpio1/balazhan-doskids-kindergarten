// Сканирует public/gallery и public/hero (включая подпапки) и записывает список
// изображений (с реальными размерами) в src/generated/media.json.
// Запускается автоматически перед `npm run dev` и `npm run build`.
//
// Главное фото первого экрана: файл main-page.* (в public/gallery или public/hero)
// либо первый файл из public/hero. В галерею оно не попадает.
//
// Одинаковые файлы (совпадает содержимое, даже под разными именами) в галерею
// попадают только один раз.
//
// Оптимизация: для каждого фото создаются уменьшенные копии WebP
// (public/media/<имя>-<хеш>-<ширина>.webp) и крошечная размытая заглушка.
// На GitHub Pages нет сервера оптимизации, поэтому next/image берёт эти копии
// через src/lib/image-loader.ts. Если sharp недоступен — используются оригиналы.
import { createHash } from "node:crypto";
import { readdir, readFile, mkdir, writeFile, access, unlink } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
const HERO_NAME = /^main-page\.[a-z]+$/i;
const OPT_DIR = path.join(root, "public", "media");
/** Ширины уменьшенных копий (не больше оригинала). */
const WIDTHS = [480, 800, 1200, 1600];
const WEBP_QUALITY = 78;

let sharp = null;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("[media] sharp недоступен — оптимизированные копии не создаются, используются оригиналы");
}

/** Размеры JPEG / PNG / WebP без сторонних зависимостей. */
function imageSize(buf) {
  // PNG
  if (buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // WebP
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  // JPEG: ищем маркер SOFn; учитываем EXIF-поворот (90°/270°)
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    let rotated = false;
    while (offset < buf.length) {
      if (buf[offset] !== 0xff) { offset++; continue; }
      const marker = buf[offset + 1];
      const len = buf.readUInt16BE(offset + 2);
      if (marker === 0xe1 && buf.toString("ascii", offset + 4, offset + 8) === "Exif") {
        rotated = exifRotated(buf, offset + 10);
      }
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        const height = buf.readUInt16BE(offset + 5);
        const width = buf.readUInt16BE(offset + 7);
        return rotated ? { width: height, height: width } : { width, height };
      }
      offset += 2 + len;
    }
  }
  return null;
}

function exifRotated(buf, tiff) {
  try {
    const le = buf.toString("ascii", tiff, tiff + 2) === "II";
    const u16 = (o) => (le ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
    const u32 = (o) => (le ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
    const ifd = tiff + u32(tiff + 4);
    const count = u16(ifd);
    for (let i = 0; i < count; i++) {
      const entry = ifd + 2 + i * 12;
      if (u16(entry) === 0x0112) return u16(entry + 8) >= 5;
    }
  } catch {
    /* повреждённый EXIF — считаем, что поворота нет */
  }
  return false;
}

/** Все файлы папки, включая вложенные (пути относительно public/<dir>). */
async function walk(abs, rel = "") {
  let entries = [];
  try {
    entries = await readdir(path.join(abs, rel), { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...(await walk(abs, r)));
    else if (IMAGE.test(e.name)) out.push(r);
  }
  return out;
}

async function list(dir) {
  const abs = path.join(root, "public", dir);
  const items = [];
  for (const rel of await walk(abs)) {
    const buf = await readFile(path.join(abs, rel));
    const size = imageSize(buf) ?? { width: 1600, height: 1200 };
    const hash = createHash("sha1").update(buf).digest("hex");
    const name = path.basename(rel);
    items.push({ name, src: `/${dir}/${rel.split("/").map(encodeURIComponent).join("/")}`, file: path.join(abs, rel), hash, ...size });
  }
  return items.sort((a, b) => a.src.localeCompare(b.src, undefined, { numeric: true, sensitivity: "base" }));
}

const exists = (p) => access(p).then(() => true, () => false);
const usedFiles = new Set();

/** Уменьшенные WebP-копии и размытая заглушка. Готовые копии не пересоздаются. */
async function optimize(item) {
  if (!sharp) return {};
  const base = `${item.name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9_-]+/gi, "-")}-${item.hash.slice(0, 10)}`;
  const widths = [...new Set(WIDTHS.map((w) => Math.min(w, item.width)))];
  const variants = [];
  for (const w of widths) {
    const fileName = `${base}-${w}.webp`;
    const out = path.join(OPT_DIR, fileName);
    usedFiles.add(fileName);
    if (!(await exists(out))) {
      await sharp(item.file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: WEBP_QUALITY, effort: 5 }).toFile(out);
    }
    variants.push({ w, src: `/media/${fileName}` });
  }
  const blur = await sharp(item.file).rotate().resize(16).webp({ quality: 40 }).toBuffer();
  return { variants, blur: `data:image/webp;base64,${blur.toString("base64")}` };
}

await mkdir(OPT_DIR, { recursive: true });

const galleryAll = await list("gallery");
const heroDir = await list("hero");

const heroItem =
  galleryAll.find((f) => HERO_NAME.test(f.name)) ?? heroDir.find((f) => HERO_NAME.test(f.name)) ?? heroDir[0] ?? null;

// Убираем главное фото и повторы (одинаковое содержимое под разными именами)
const seen = new Set(heroItem ? [heroItem.hash] : []);
const gallery = [];
for (const f of galleryAll) {
  if (seen.has(f.hash)) {
    if (f !== heroItem) console.warn(`[media] пропущен повтор: ${f.src}`);
    continue;
  }
  seen.add(f.hash);
  gallery.push(f);
}

const entry = async (item) => ({
  name: item.name,
  src: item.src,
  width: item.width,
  height: item.height,
  ...(await optimize(item)),
});

const manifest = {
  hero: heroItem ? await entry(heroItem) : null,
  gallery: await Promise.all(gallery.map(entry)),
};

// Удаляем копии фото, которых больше нет
for (const f of await readdir(OPT_DIR)) {
  if (f.endsWith(".webp") && !usedFiles.has(f)) await unlink(path.join(OPT_DIR, f));
}

await mkdir(path.join(root, "src", "generated"), { recursive: true });
await writeFile(path.join(root, "src", "generated", "media.json"), JSON.stringify(manifest, null, 2) + "\n");

console.log(`[media] hero: ${heroItem?.src ?? "—"}, gallery: ${gallery.length} фото${sharp ? `, WebP-копий: ${usedFiles.size}` : ""}`);
