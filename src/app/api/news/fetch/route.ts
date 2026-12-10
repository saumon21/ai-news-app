import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { articles, type NewArticle } from "@/db/schema";
import { RSS_SOURCES, fetchRecentArticles } from "@/lib/rss";

export const maxDuration = 30;

// 지난 24시간의 RSS 기사를 수집해 현재 사용자 몫으로 저장한다.
// 번역·요약·분류는 아직 없으므로 title_ko/summary_ko는 원문으로 임시 채우고
// category_id는 null(미분류)로 둔다. Claude 연동 단계에서 덮어쓴다.
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { articles: fetched, failedSources } = await fetchRecentArticles(24);

  if (failedSources.length === RSS_SOURCES.length) {
    return NextResponse.json(
      {
        error:
          "RSS 피드를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        failedSources,
      },
      { status: 502 },
    );
  }

  if (fetched.length === 0) {
    return NextResponse.json({ added: 0, failedSources });
  }

  const rows: NewArticle[] = fetched.map((a) => ({
    userId,
    source: a.source,
    url: a.url,
    author: a.author,
    titleOriginal: a.titleOriginal,
    titleKo: a.titleOriginal,
    summaryKo: a.summary || a.titleOriginal,
    publishedAt: a.publishedAt,
    categoryId: null,
  }));

  try {
    // (user_id, url) 유니크 제약으로 이미 저장된 기사는 건너뛴다.
    const inserted = await db
      .insert(articles)
      .values(rows)
      .onConflictDoNothing({ target: [articles.userId, articles.url] })
      .returning({ id: articles.id });

    return NextResponse.json({ added: inserted.length, failedSources });
  } catch (error) {
    console.error("[news/fetch] 저장 실패", error);
    return NextResponse.json(
      { error: "기사를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
