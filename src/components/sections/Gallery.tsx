"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Photo } from "@/lib/media";
import { useLang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Lightbox } from "@/components/sections/Lightbox";
import { ChevronDown, ExpandIcon, InstagramIcon } from "@/components/ui/Icons";
import { DESKTOP_COLS, TILE_RATIO, desktopLayout, desktopSpan, mobileLayout } from "@/lib/gallery-layout";
import { delay } from "@/lib/ui";
import { Cloud, Rainbow, Sparkle, Star } from "@/components/decor/Shapes";

/** Сколько блоков сетки видно сразу на компьютере / рядов на телефоне. */
const DESKTOP_BANDS = 2;
const MOBILE_ROWS = 4;

/** Яркие рамки при наведении — в цветах сайта. */
const tones = ["hover:ring-sun", "hover:ring-sky", "hover:ring-peach", "hover:ring-leaf", "hover:ring-berry"];

type Opened = { list: Photo[]; index: number };

export function Gallery({ photos }: { photos: Photo[] }) {
  const { t } = useLang();
  const g = t.gallery;
  const [open, setOpen] = useState<Opened | null>(null);
  const [expanded, setExpanded] = useState(false);

  const desktop = useMemo(() => desktopLayout(photos), [photos]);
  const mobile = useMemo(() => mobileLayout(photos), [photos]);
  // Просмотр листает фото в том же порядке, в каком они стоят в сетке
  const desktopOrder = useMemo(() => desktop.map((d) => d.photo), [desktop]);
  const mobileOrder = useMemo(() => mobile.map((m) => m.photo), [mobile]);

  const hiddenDesktop = desktop.filter((d) => d.band >= DESKTOP_BANDS).length;
  const hiddenMobile = mobile.filter((m) => m.row >= MOBILE_ROWS).length;

  return (
    <section data-section="gallery" className="relative py-14 sm:py-20 lg:py-24">
      <Sparkle className="absolute top-14 right-[8%] hidden size-6 animate-twinkle md:block" />
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading id="gallery" eyebrow={g.eyebrow} title={g.title} text={g.text} tone="leaf" />
          <a
            href={site.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-reveal
            className="hidden min-h-12 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-bold text-ink shadow-soft ring-1 ring-line transition-colors hover:bg-berry-soft md:inline-flex"
          >
            <InstagramIcon className="size-5 text-[#c13584]" />
            {site.instagramHandle}
          </a>
        </div>

        {photos.length === 0 ? (
          <EmptyGallery />
        ) : (
          <>
            {/* Телефон: 2 колонки — крупное фото на всю ширину, затем пары */}
            <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:hidden">
              {mobile.map((m, i) => (
                <li
                  key={m.photo.src}
                  data-reveal
                  style={delay((i % 3) * 70)}
                  className={`${m.full ? "col-span-2" : ""} ${!expanded && m.row >= MOBILE_ROWS ? "hidden" : ""}`}
                >
                  <Tile
                    photo={m.photo}
                    number={i + 1}
                    tone={tones[i % tones.length]}
                    sizes={m.full ? "100vw" : "50vw"}
                    aspect={m.full ? (m.photo.width > m.photo.height ? "4 / 3" : "4 / 5") : "3 / 4"}
                    onOpen={() => setOpen({ list: mobileOrder, index: i })}
                    rounded="rounded-[1.25rem]"
                  />
                </li>
              ))}
            </ul>

            {/* Планшет и компьютер: сетка с крупными и обычными плитками */}
            <div className="@container mt-10 hidden sm:block lg:mt-12">
              <ul
                className="grid gap-3 [--g:0.75rem] lg:gap-4 lg:[--g:1rem]"
                style={{
                  gridTemplateColumns: `repeat(${DESKTOP_COLS}, minmax(0, 1fr))`,
                  // плитка 1×2 ряда: высота = ширина × TILE_RATIO
                  gridAutoRows: `calc(((100cqw - ${DESKTOP_COLS - 1} * var(--g)) / ${DESKTOP_COLS} * ${TILE_RATIO} - var(--g)) / 2)`,
                }}
              >
                {desktop.map((d, i) => {
                  const span = desktopSpan[d.kind];
                  return (
                    <li
                      key={d.photo.src}
                      data-reveal
                      style={{
                        ...delay((i % 5) * 70),
                        gridColumn: `${d.col} / span ${span.cols}`,
                        gridRow: `${d.row} / span ${span.rows}`,
                      }}
                      className={!expanded && d.band >= DESKTOP_BANDS ? "hidden" : ""}
                    >
                      <Tile
                        photo={d.photo}
                        number={i + 1}
                        tone={tones[i % tones.length]}
                        sizes={d.kind === "single" ? "(min-width: 1024px) 280px, 25vw" : "(min-width: 1024px) 560px, 50vw"}
                        onOpen={() => setOpen({ list: desktopOrder, index: i })}
                        rounded={d.kind === "single" ? "rounded-[1.5rem]" : "rounded-[1.75rem]"}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>

            <MoreButton count={hiddenMobile} expanded={expanded} onToggle={() => setExpanded((v) => !v)} className="flex sm:hidden" />
            <MoreButton count={hiddenDesktop} expanded={expanded} onToggle={() => setExpanded((v) => !v)} className="hidden sm:flex" />
          </>
        )}
      </div>

      {open ? (
        <Lightbox
          photos={open.list}
          index={open.index}
          onChange={(index) => setOpen((o) => (o ? { ...o, index } : o))}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </section>
  );
}

function Tile({
  photo,
  number,
  tone,
  sizes,
  aspect,
  rounded,
  onOpen,
}: {
  photo: Photo;
  number: number;
  tone: string;
  sizes: string;
  /** Пропорция плитки на телефоне; на компьютере высоту задаёт сетка. */
  aspect?: string;
  rounded: string;
  onOpen: () => void;
}) {
  const { t } = useLang();
  const g = t.gallery;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${g.open}: ${number}`}
      style={aspect ? { aspectRatio: aspect } : undefined}
      className={`group relative block size-full overflow-hidden bg-cream-deep shadow-card ring-4 ring-transparent transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-pop focus-visible:ring-sky active:scale-[0.98] ${rounded} ${tone}`}
    >
      <Image
        src={photo.src}
        alt={`${g.photo} ${number}`}
        fill
        sizes={sizes}
        quality={70}
        loading="lazy"
        placeholder={photo.blur ? "blur" : "empty"}
        blurDataURL={photo.blur}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <span className="absolute right-3 bottom-3 grid size-10 translate-y-2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        <ExpandIcon className="size-[18px]" />
      </span>
    </button>
  );
}

function MoreButton({
  count,
  expanded,
  onToggle,
  className,
}: {
  count: number;
  expanded: boolean;
  onToggle: () => void;
  className: string;
}) {
  const { t } = useLang();
  const g = t.gallery;
  if (count === 0) return null;
  return (
    <div className={`mt-6 justify-center ${className}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-leaf-soft px-6 text-[15px] font-bold text-leaf-deep transition-colors hover:bg-leaf/40"
      >
        {expanded ? g.less : `${g.more} (${count})`}
        <ChevronDown className={`size-5 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}

function EmptyGallery() {
  const { t } = useLang();
  const g = t.gallery;
  return (
    <div data-reveal className="relative mt-9 overflow-hidden rounded-[2rem] bg-leaf-soft px-5 py-9 sm:mt-12 sm:px-10 sm:py-12">
      <Cloud className="absolute top-5 right-5 w-16 sm:w-24" />
      <Star className="absolute bottom-6 left-6 hidden size-7 sm:block" />
      {/* «рамки» будущих фото */}
      <div aria-hidden className="mx-auto mb-7 flex max-w-xs items-end justify-center gap-3 sm:max-w-sm">
        <span className="h-20 w-16 -rotate-6 rounded-2xl bg-white shadow-card ring-4 ring-white sm:h-24 sm:w-20">
          <span className="block size-full rounded-xl bg-sun-soft" />
        </span>
        <span className="grid h-28 w-24 place-items-center rounded-2xl bg-white shadow-pop ring-4 ring-white sm:h-32 sm:w-28">
          <Rainbow className="w-14 sm:w-16" />
        </span>
        <span className="h-20 w-16 rotate-6 rounded-2xl bg-white shadow-card ring-4 ring-white sm:h-24 sm:w-20">
          <span className="block size-full rounded-xl bg-sky-soft" />
        </span>
      </div>
      <div className="relative mx-auto max-w-md text-center">
        <h3 className="text-[1.3rem] leading-tight font-bold text-ink sm:text-[1.5rem]">{g.emptyTitle}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft sm:text-[16px]">{g.emptyText}</p>
        <a
          href={site.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-bold text-ink shadow-soft ring-1 ring-line transition-colors hover:bg-berry-soft"
        >
          <InstagramIcon className="size-5 text-[#c13584]" />
          {g.emptyCta}
        </a>
      </div>
    </div>
  );
}
