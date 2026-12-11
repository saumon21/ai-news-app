import { auth } from "@clerk/nextjs/server";
import { eq, inArray, and } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { articles, type NewArticle } from "@/db/schema";
import { enrichArticles } from "@/lib/claude";
import { getOrSeedCategories } from "@/lib/categories";
import { RSS_SOURCES, fetchRecentArticles } from "@/lib/rss";

export const maxDuration = 30;

// 지난 24시간의 RSS 기사를 수집하고, 아직 저장되지 않은 기사만 Claude(Haiku)로
// 번역·요약·분류해 현재 사용자 몫으로 저장한다.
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

  try {
    // 이미 저장된 URL은 Claude를 호출하지 않고 건너뛴다.
    const saved = await db
      .select({ url: articles.url })
      .from(articles)
      .where(
        and(
          eq(articles.userId, userId),
          inArray(
            articles.url,
            fetched.map((a) => a.url),
          ),
        ),
      );
    const savedUrls = new Set(saved.map((r) => r.url));
    const fresh = fetched.filter((a) => !savedUrls.has(a.url));
    if (fresh.length === 0) {
      return NextResponse.json({ added: 0, enrichFailed: 0, failedSources });
    }

    const userCategories = await getOrSeedCategories(userId);
    const enriched = await enrichArticles(fresh, userCategories);

    const rows: NewArticle[] = enriched.map((a) => ({
      userId,
      source: a.source,
      url: a.url,
      author: a.author,
      titleOriginal: a.titleOriginal,
      titleKo: a.titleKo,
      summaryKo: a.summaryKo,
      publishedAt: a.publishedAt,
      categoryId: a.categoryId,
    }));

    // (user_id, url) 유니크 제약으로 이미 저장된 기사는 건너뛴다.
    const inserted = await db
      .insert(articles)
      .values(rows)
      .onConflictDoNothing({ target: [articles.userId, articles.url] })
      .returning({ id: articles.id });

    return NextResponse.json({
      added: inserted.length,
      enrichFailed: enriched.filter((a) => !a.enriched).length,
      failedSources,
    });
  } catch (error) {
    console.error("[news/fetch] 저장 실패", error);
    return NextResponse.json(
      { error: "기사를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
