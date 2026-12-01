"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/lib/media";
import { useLang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Lightbox } from "@/components/sections/Lightbox";
import { ChevronDown, ExpandIcon, InstagramIcon } from "@/components/ui/Icons";
import { DESKTOP_VISIBLE, hiddenCount, tileVisibility } from "@/lib/gallery-layout";
import { delay } from "@/lib/ui";
import { Cloud, Rainbow, Sparkle, Star } from "@/components/decor/Shapes";

/** Яркие рамки при наведении — в цветах сайта. */
const tones = ["hover:ring-sun", "hover:ring-sky", "hover:ring-peach", "hover:ring-leaf", "hover:ring-berry"];

export function Gallery({ photos }: { photos: Photo[] }) {
  const { t } = useLang();
  const g = t.gallery;
  const [open, setOpen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const hidden = hiddenCount(photos.length);

  const toggle = () => {
    // При сворачивании возвращаемся к началу галереи, если ушли ниже
    if (expanded) {
      const head = document.getElementById("gallery");
      if (head && head.getBoundingClientRect().top < 0) head.scrollIntoView({ behavior: "smooth" });
    }
    setExpanded((v) => !v);
  };

  return (
    <section data-section="gallery" className="relative py-10 sm:py-14 lg:py-16">
      <Sparkle className="absolute top-10 right-[8%] hidden size-6 animate-twinkle md:block" />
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
            {/* Телефон: 2 колонки; планшет и компьютер: 4 колонки, первое фото крупное.
                Высота рядов подстраивается под высоту экрана (gallery-grid в globals.css). */}
            <div className="@container mt-5 sm:mt-7">
              <ul className="gallery-grid grid grid-cols-2 gap-[var(--g)] sm:grid-cols-4">
                {photos.map((p, i) => (
                  <li
                    key={p.src}
                    data-reveal
                    style={delay((i % DESKTOP_VISIBLE) * 60)}
                    className={`${i === 0 ? "sm:col-span-2 sm:row-span-2" : ""} ${tileVisibility(i, expanded)}`}
                  >
                    <Tile
                      photo={p}
                      number={i + 1}
                      tone={tones[i % tones.length]}
                      sizes={i === 0 ? "(min-width: 1024px) 560px, (min-width: 640px) 50vw, 50vw" : "(min-width: 1024px) 280px, (min-width: 640px) 25vw, 50vw"}
                      onOpen={() => setOpen(i)}
                      rounded={i === 0 ? "rounded-[1.25rem] sm:rounded-[1.75rem]" : "rounded-[1.1rem] sm:rounded-[1.4rem]"}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <MoreButton count={hidden.mobile} expanded={expanded} onToggle={toggle} className="flex sm:hidden" />
            <MoreButton count={hidden.desktop} expanded={expanded} onToggle={toggle} className="hidden sm:flex" />
          </>
        )}
      </div>

      {open !== null ? (
        <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </section>
  );
}

function Tile({
  photo,
  number,
  tone,
  sizes,
  rounded,
  onOpen,
}: {
  photo: Photo;
  number: number;
  tone: string;
  sizes: string;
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
      className={`group relative block size-full overflow-hidden bg-cream-deep shadow-card ring-4 ring-transparent transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-pop focus-visible:ring-sky active:scale-[0.98] ${rounded} ${tone}`}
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
      <span className="absolute right-2.5 bottom-2.5 grid size-9 translate-y-2 place-items-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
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
    <div className={`mt-4 justify-center sm:mt-5 ${className}`}>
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
