import type { AppManifest } from "../../platform/types.ts";
export const manifest = {
  id: "markdown-pdf",
  path: "markdown-pdf",
  name: { ja: "Markdown → PDF", en: "Markdown to PDF" },
  description: {
    ja: "Markdown をブラウザ内で整えて PDF に保存",
    en: "Turn Markdown into a print-ready PDF in your browser",
  },
  highlights: {
    ja: ["書きながらプレビュー", "用紙・余白・文字サイズを指定", "画像入りの文書も OK"],
    en: ["Live preview", "Paper, margin & font size", "Supports images"],
  },
  featuredGuides: [
    {
      slug: "markdown-syntax",
      title: {
        ja: "Markdown の書き方早見表",
        en: "Markdown Syntax Cheat Sheet",
      },
    },
    {
      slug: "pdf-tips",
      title: {
        ja: "Markdown から見やすい PDF を作るコツ",
        en: "Tips for Clean PDFs from Markdown",
      },
    },
  ],
  category: "document",
  status: "public",
  icon: "file-text",
  order: 20,
  menu: [
    { page: "", label: { ja: "変換", en: "Convert" } },
    { page: "guide", label: { ja: "ガイド", en: "Guide" } },
  ],
} satisfies AppManifest;
