/**
 * Официальные документы детского сада.
 *
 * Все документы лежат в общей папке Google Drive (`documentsFolder`) —
 * на сайте показывается карточка «Құжаттарды қарау / Посмотреть документы».
 *
 * Чтобы вывести отдельные карточки документов, допишите объекты в массив
 * `documents` (названия — точно как у файлов в папке):
 *
 *   {
 *     title: { kk: "Жарғы", ru: "Устав" },
 *     url: "https://drive.google.com/file/d/<id>/view",  // или "/documents/ustav.pdf" из public/documents/
 *     source: "google-drive",
 *   },
 *
 * source: "pdf" | "google-drive" | "link".
 */
export type DocumentSource = "pdf" | "google-drive" | "link";

export type DocumentLink = {
  title: { kk: string; ru: string };
  url: string;
  source: DocumentSource;
};

export const documents: DocumentLink[] = [];

/** Общая папка Google Drive с документами («Документы (Doskids)»). */
export const documentsFolder = {
  url: "https://drive.google.com/drive/folders/1orGYVBe4axp1kswNbic1lXVTNkEUXfQJ?usp=sharing",
};
