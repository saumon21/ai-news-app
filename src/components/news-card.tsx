import type { Article } from "@/db/schema";
import { SaveNewsButton } from "@/components/save-news-button";
import { getCategoryColor, type CategoryColor } from "@/lib/category-colors";

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Seoul",
});

export function NewsCard({
  article,
  categoryName,
  colors,
}: {
  article: Article;
  categoryName: string | null;
  colors?: Map<string, CategoryColor>;
}) {
  const date = article.publishedAt ?? article.createdAt;

  return (
    <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex min-w-0 max-w-[60%] rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryColor(categoryName, colors).badge}`}
        >
          <span className="truncate">{categoryName ?? "미분류"}</span>
        </span>
        <time
          dateTime={date.toISOString()}
          className="shrink-0 text-xs text-slate-500 dark:text-slate-400"
        >
          {dateFormatter.format(date)}
        </time>
      </div>

      <h2
        title={article.titleOriginal}
        className="mt-3 line-clamp-2 break-words text-base font-semibold leading-snug text-slate-900 dark:text-slate-100"
      >
        {article.titleKo}
      </h2>
      <p className="mt-2 line-clamp-4 break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {article.summaryKo}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <span className="min-w-0 truncate text-xs text-slate-500 dark:text-slate-400">
          {article.source}
        </span>
        <div className="flex shrink-0 items-center gap-3">
          <SaveNewsButton
            articleId={article.id}
            initiallySaved={Boolean(article.notionPageId)}
          />
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="-my-1.5 inline-flex min-h-9 items-center py-1.5 text-sm text-slate-600 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-slate-300 dark:hover:text-indigo-400"
          >
            원문 보기 ↗
          </a>
        </div>
      </div>
    </article>
  );
}
