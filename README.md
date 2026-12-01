# «Балажан» — лендинг ясли-сада (ТОО «Доскидс»)

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4. Языки: казахский (по умолчанию) и русский.
Только светлая тема.

## Запуск

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production-сборка
```

## Фотографии

Фото подключаются автоматически: перед `dev`/`build` скрипт `scripts/media-manifest.mjs`
сканирует папки и сохраняет список с реальными размерами в `src/generated/media.json`.

- **Главное фото** — файл `main-page.*` в `public/gallery/` или `public/hero/` (или первый файл в `public/hero/`).
  В галерею оно не попадает. Пока файла нет, на первом экране показывается иллюстрация.
- **Галерея** — любые `.jpg/.jpeg/.png/.webp/.avif` в `public/gallery/` и её подпапках
  (сортировка по имени: `image1`, `image2`, …, `image10`). Одинаковые файлы показываются один раз.
  Пока папка пуста — аккуратная заглушка со ссылкой на Instagram.
- **Оптимизация** — при сборке создаются WebP-копии 480–1600 px в `public/media/` (папка не хранится в git)
  и размытые заглушки на время загрузки. Раскладка сетки строится автоматически
  (`src/lib/gallery-layout.ts`): на компьютере — крупные и обычные плитки, на телефоне — 2 колонки.

## Документы

Добавьте ссылки в `src/lib/documents.ts` (PDF — в `public/documents/`). Пока список пуст — показывается заглушка.

## Контакты и карта 2GIS

Все контакты — в `src/lib/site.ts`.

- Дома «Балауса, 10» в 2GIS пока нет, поэтому ссылки «Открыть в 2GIS» и «Маршрут» ведут на
  улицу Балауса в с. Караой (geo-id `70030076311623581`, координаты 43.52089, 76.83115).
- Если у сада появится карточка в 2GIS — впишите её id в `twoGisFirmId`.
- Интерактивная карта 2GIS MapGL включается ключом (бесплатно на https://dev.2gis.com):
  переменная окружения `NEXT_PUBLIC_2GIS_KEY` (локально в `.env.local`, для GitHub Pages — секрет репозитория `NEXT_PUBLIC_2GIS_KEY` в Settings → Secrets and variables → Actions).
  Без ключа показывается схема с меткой и адресом.

## Деплой на GitHub Pages

Сайт: https://doskids.edu.kz/ (GitHub Pages с собственным доменом; в Settings → Pages → Source выбрано «GitHub Actions», Custom domain — `doskids.edu.kz`).

Каждый `git push` в ветку `main` запускает `.github/workflows/deploy.yml`: статическая сборка
(`GITHUB_PAGES=true npm run build` → папка `out`) и публикация на GitHub Pages.

```bash
git add .
git commit -m "Update website"
git push
```

Проверить сборку для Pages локально:
`GITHUB_PAGES=true NEXT_PUBLIC_SITE_URL=https://doskids.edu.kz npm run build` (результат — в `out/`).
Сайт работает с корня домена, basePath пустой. Для публикации в подкаталоге
(например, `https://cpio1.github.io/balazhan-doskids-kindergarten/`) задайте при сборке
`BASE_PATH=/balazhan-doskids-kindergarten` — пути к файлам из `public` получат префикс
автоматически через `withBasePath()` из `src/lib/paths.ts`.
