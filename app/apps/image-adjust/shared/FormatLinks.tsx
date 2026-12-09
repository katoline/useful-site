/**
 * 形式別の入口ページ（変換方向・圧縮形式）への一覧。トップと各入口ページの下に置き、
 * どの組み合わせのページからも他のページへ辿れるようにする。表示中のページはリンクにしない。
 */
import { LocalizedLink } from "~/platform/shell/LocalizedLink";
import { COMPRESS_FORMATS, CONVERT_PAIRS, FORMAT_LABEL, parseConvertPair } from "../domain/pages";
import { useI18n } from "../i18n";

export interface FormatLinksProps {
  /** 表示中のページ（言語なしのパス。例 "convert/png-to-webp"）。一覧の中で現在地として示す */
  current?: string;
}

const linkClass =
  "inline-flex min-h-11 items-center rounded-md border border-border px-3 text-sm underline-offset-4 hover:bg-accent hover:text-accent-foreground hover:underline";
const currentClass =
  "inline-flex min-h-11 items-center rounded-md border border-foreground px-3 text-sm font-medium";

function Item({ page, label, current }: { page: string; label: string; current?: string }) {
  if (page === current)
    return (
      <li>
        <span className={currentClass} aria-current="page">
          {label}
        </span>
      </li>
    );
  return (
    <li>
      <LocalizedLink page={page} className={linkClass}>
        {label}
      </LocalizedLink>
    </li>
  );
}

export function FormatLinks({ current }: FormatLinksProps) {
  const { t } = useI18n();
  return (
    <nav className="mt-12 flex max-w-3xl flex-col gap-4" aria-labelledby="format-links">
      <h2 id="format-links" className="text-xl font-semibold">
        {t("formatLinks.title")}
      </h2>
      <p className="text-sm leading-6 text-muted-foreground">{t("formatLinks.lead")}</p>
      <div className="flex flex-col gap-2">
        <h3 className="text-base font-semibold">{t("formatLinks.convert")}</h3>
        <ul className="flex flex-wrap gap-2">
          {CONVERT_PAIRS.map((pair) => {
            const { from, to } = parseConvertPair(pair);
            return (
              <Item
                key={pair}
                page={`convert/${pair}`}
                current={current}
                label={t("pages.convert.title", { from: FORMAT_LABEL[from], to: FORMAT_LABEL[to] })}
              />
            );
          })}
        </ul>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-base font-semibold">{t("formatLinks.compress")}</h3>
        <ul className="flex flex-wrap gap-2">
          {COMPRESS_FORMATS.map((format) => (
            <Item
              key={format}
              page={`compress/${format}`}
              current={current}
              label={t("pages.compress.title", { format: FORMAT_LABEL[format] })}
            />
          ))}
        </ul>
      </div>
    </nav>
  );
}
