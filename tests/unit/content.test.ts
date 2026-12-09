import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LANGS } from "~/platform/i18n/langs";
import { EXTERNAL_TRANSMISSION_ANCHOR } from "~/platform/legal/paths";
import type { AppManifest } from "~/platform/types";
import { findMissingTranslations } from "../../scripts/vite-plugin-site-files";

const SHARED_CONTENT_DIR = path.resolve(import.meta.dirname, "../../app/platform/content");
const APPS_DIR = path.resolve(import.meta.dirname, "../../app/apps");

describe("content（MDX）", () => {
  it("片方の言語にしか無い記事を検出できる", () => {
    const fixture = path.resolve(import.meta.dirname, "../fixtures/content-missing");
    expect(findMissingTranslations(fixture)).toEqual(["en/only-ja.mdx"]);
  });

  it("サイト共通の記事と、各アプリの記事は日英が揃っている", () => {
    expect(findMissingTranslations(SHARED_CONTENT_DIR)).toEqual([]);
    for (const app of readdirSync(APPS_DIR)) {
      const dir = path.join(APPS_DIR, app, "content");
      if (existsSync(dir)) expect(findMissingTranslations(dir), app).toEqual([]);
    }
  });

  it("アプリの domain/guides.ts の記事は日英とも content/ にある", async () => {
    for (const app of readdirSync(APPS_DIR)) {
      const file = path.join(APPS_DIR, app, "domain", "guides.ts");
      if (!existsSync(file)) continue;
      const { GUIDE_SLUGS } = (await import(file)) as { GUIDE_SLUGS: readonly string[] };
      expect(GUIDE_SLUGS.length, app).toBeGreaterThan(0);
      for (const lang of LANGS)
        for (const slug of GUIDE_SLUGS)
          expect(
            existsSync(path.join(APPS_DIR, app, "content", lang, `${slug}.mdx`)),
            `${app} ${lang}/${slug}`,
          ).toBe(true);
    }
  });

  it("manifest の featuredGuides（ポータルのおすすめ記事）は記事があり、題名が frontmatter と一致する", async () => {
    for (const app of readdirSync(APPS_DIR)) {
      const file = path.join(APPS_DIR, app, "manifest.ts");
      if (!existsSync(file)) continue;
      const { manifest } = (await import(file)) as { manifest: AppManifest };
      for (const guide of manifest.featuredGuides ?? [])
        for (const lang of LANGS) {
          const mdx = path.join(APPS_DIR, app, "content", lang, `${guide.slug}.mdx`);
          expect(existsSync(mdx), `${app} ${lang}/${guide.slug}`).toBe(true);
          const title = readFileSync(mdx, "utf8").match(/^\s*title:\s*"((?:[^"\\]|\\.)*)"/m)?.[1];
          expect(guide.title[lang], `${app} ${lang}/${guide.slug}`).toBe(
            title === undefined ? undefined : JSON.parse(`"${title}"`),
          );
        }
    }
  });

  it("運営者情報のページに運営者名とお問い合わせ先がある", () => {
    for (const lang of LANGS) {
      const about = readFileSync(path.join(SHARED_CONTENT_DIR, lang, "about.mdx"), "utf8");
      expect(about).toMatch(/export const frontmatter/);
      expect(about).toContain("katoline");
      expect(about).toContain("<ContactEmail />");
    }
  });

  it("プライバシーポリシーに外部送信規律の見出し（フッターのリンク先）がある", () => {
    for (const lang of LANGS) {
      expect(readFileSync(path.join(SHARED_CONTENT_DIR, lang, "privacy.mdx"), "utf8")).toContain(
        `<h2 id="${EXTERNAL_TRANSMISSION_ANCHOR}">`,
      );
    }
  });

  it.each(LANGS)("%s の共通規約は frontmatter を持ち、アプリ固有の記載を含まない", (lang) => {
    for (const page of ["privacy", "terms"]) {
      const common = readFileSync(path.join(SHARED_CONTENT_DIR, lang, `${page}.mdx`), "utf8");
      expect(common).toMatch(/export const frontmatter/);
      expect(common).not.toContain("image-adjust:");
    }
  });
});
