import Parser from "rss-parser";

// 고정 RSS 소스. 소스 관리 UI는 없고, 추가가 필요하면 이 배열만 수정한다.
export const RSS_SOURCES = [
  {
    name: "TechCrunch AI",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
  },
  {
    name: "The Verge AI",
    url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  },
] as const;

// 1회 수집 시 저장할 최대 기사 수
const MAX_ITEMS = 50;
// 임시 요약(summary_ko) 최대 길이. Claude 요약 단계에서 덮어쓴다.
const MAX_SUMMARY_LENGTH = 500;
const FEED_TIMEOUT_MS = 10_000;

export type FeedArticle = {
  source: string;
  url: string;
  author: string | null;
  titleOriginal: string;
  // RSS description/content에서 HTML을 걷어낸 텍스트
  summary: string;
  publishedAt: Date;
};

export type FetchResult = {
  articles: FeedArticle[];
  failedSources: string[];
};

// TechCrunch는 기본 User-Agent 요청을 403으로 막으므로 식별 가능한 UA를 보낸다.
const parser = new Parser({
  timeout: FEED_TIMEOUT_MS,
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; AI-News-Collector/1.0)",
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
  },
});

const NAMED_ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

function decodeEntities(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (match, dec, hex, name) => {
    if (name) return NAMED_ENTITIES[name.toLowerCase()] ?? match;
    const code = dec ? Number(dec) : parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}

function stripHtml(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

// 지난 `hours`시간 안에 발행된 기사를 모든 소스에서 모아 최신순으로 돌려준다.
// 소스 하나가 실패해도 나머지 결과는 살리고, 실패한 소스 이름은 failedSources에 담는다.
export async function fetchRecentArticles(hours = 24): Promise<FetchResult> {
  const cutoff = Date.now() - hours * 60 * 60 * 1000;

  const settled = await Promise.allSettled(
    RSS_SOURCES.map((source) => parser.parseURL(source.url)),
  );

  const failedSources: string[] = [];
  const byUrl = new Map<string, FeedArticle>();

  settled.forEach((result, i) => {
    const source = RSS_SOURCES[i].name;
    if (result.status === "rejected") {
      failedSources.push(source);
      return;
    }

    for (const item of result.value.items) {
      const url = item.link?.trim();
      const title = item.title ? decodeEntities(item.title).trim() : undefined;
      const dateStr = item.isoDate ?? item.pubDate;
      if (!url || !title || !dateStr) continue;

      const publishedAt = new Date(dateStr);
      if (Number.isNaN(publishedAt.getTime()) || publishedAt.getTime() < cutoff) {
        continue;
      }
      if (byUrl.has(url)) continue;

      const rawSummary =
        item.contentSnippet ?? item.summary ?? item.content ?? "";
      byUrl.set(url, {
        source,
        url,
        // TechCrunch(RSS)는 creator, The Verge(Atom)는 author에 작성자가 들어온다.
        author: (item.creator ?? item.author)?.trim() || null,
        titleOriginal: title,
        summary: truncate(stripHtml(rawSummary), MAX_SUMMARY_LENGTH),
        publishedAt,
      });
    }
  });

  const articles = [...byUrl.values()]
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, MAX_ITEMS);

  return { articles, failedSources };
}
