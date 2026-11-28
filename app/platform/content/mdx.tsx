/**
 * MDX（content/<lang>/*.mdx）の表示。plan.md §2.6・§9.3。
 *
 * MDX の書き方（content/ の記事で守ること）
 * - 先頭で `export const frontmatter = { title, description, datePublished, dateModified }` を出す
 *   （YAML の frontmatter は使わない）。title はページの h1・<title>、description は meta description
 * - 本文の見出しは h2 から。h1 はページ側で出す
 * - サイト内リンクは BASE_PATH と言語接頭辞を付けないページパスで書く（例 `[変換](/convert/png-to-webp/)`）。
 *   表示中の言語の URL に直して <Link> にする
 * - 記事内広告は `<Ad />`（ガイドのみ）
 * - サイト名は `<SiteName />`、公開中のアプリの一覧（名前と説明）は `<SiteApps />`、
 *   お問い合わせのメールアドレス（mailto のリンク）は `<ContactEmail />`
 */
import type { MDXComponents, MDXContent } from "mdx/types";
import { type ComponentProps, createContext, type ReactNode, useContext } from "react";
import { Link, useLocation } from "react-router";
import { AdSlot } from "~/platform/ads/AdSlot";
import { CONTACT_EMAIL, SITE_NAME } from "~/platform/config";
import { type Lang, useLang } from "~/platform/i18n";
import { SITE_PAGES } from "~/platform/legal/paths";
import { createAppPaths, parsePath } from "~/platform/paths";
import { listedApps } from "~/platform/registry";
import { handleAppNavigation } from "~/platform/shell/app-navigation";
import "./prose.css";

export interface ContentFrontmatter {
  title: string;
  description: string;
  /** YYYY-MM-DD */
  datePublished: string;
  dateModified: string;
}

export interface ContentModule {
  default: MDXContent;
  frontmatter: ContentFrontmatter;
}

const ContentAppContext = createContext<string | undefined>(undefined);

/** import.meta.glob の結果から、言語と名前（ファイル名から .mdx を除いたもの）で記事を選ぶ */
export function pickContent(
  modules: Record<string, ContentModule>,
  lang: Lang,
  name: string,
): ContentModule | undefined {
  const suffix = `/content/${lang}/${name}.mdx`;
  const key = Object.keys(modules).find((k) => k.endsWith(suffix));
  return key ? modules[key] : undefined;
}

/** サイト内リンク（"/guide/…/#x"）を表示中の言語の URL に直す。外部リンクはそのまま */
export function MdxLink({ href = "", children, ...props }: ComponentProps<"a">) {
  const lang = useLang();
  const appPath = useContext(ContentAppContext);
  const { pathname } = useLocation();
  if (href.startsWith("/") && !href.startsWith("//")) {
    const [path = "", hash] = href.split("#");
    const target = parsePath(path);
    const sitePage = SITE_PAGES.some((page) => target.page.split("/")[0] === page);
    const targetApp = target.appPath || (sitePage ? "" : (appPath ?? parsePath(pathname).appPath));
    const to = `${createAppPaths(targetApp).localizedPath(lang, target.page)}${hash ? `#${hash}` : ""}`;
    return (
      <Link to={to} {...props}>
        {children}
      </Link>
    );
  }
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

/** 記事内広告（plan.md §7.2。解説ページの本文中に 1〜2 枠） */
function InArticleAd() {
  return <AdSlot format="in-article" />;
}

const COMPONENTS: MDXComponents = { a: MdxLink, Ad: InArticleAd };

function SiteName() {
  return SITE_NAME[useLang()];
}

/** お問い合わせのメールアドレス（mailto のリンク） */
function ContactEmail() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

/** 公開中のアプリの一覧（運営者情報のページ用。アプリを足し引きしても本文を直さなくてよい） */
function SiteApps() {
  const lang = useLang();
  return (
    <ul>
      {listedApps.map((app) => (
        <li key={app.id}>
          <Link
            to={createAppPaths(app.path).localizedPath(lang, "")}
            onClick={(event) => handleAppNavigation(event, "")}
          >
            {app.name[lang]}
          </Link>
          {lang === "ja" ? "：" : ": "}
          {app.description[lang]}
        </li>
      ))}
    </ul>
  );
}

export function MdxBody({
  body: Body,
  appPath,
  children,
}: {
  body: MDXContent;
  appPath?: string;
  children?: ReactNode;
}) {
  return (
    <ContentAppContext.Provider value={appPath}>
      <div className="prose-content">
        <Body components={{ ...COMPONENTS, SiteName, SiteApps, ContactEmail }} />
        {children}
      </div>
    </ContentAppContext.Provider>
  );
}

/** 記事の本文（見出し・表・コードの見た目は prose.css） */
export function ContentBody({
  content,
  appPath,
  children,
}: {
  content: ContentModule;
  appPath?: string;
  children?: ReactNode;
}) {
  return (
    <MdxBody body={content.default} appPath={appPath}>
      {children}
    </MdxBody>
  );
}
