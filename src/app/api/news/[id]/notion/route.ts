import { auth } from "@clerk/nextjs/server";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { archiveNewsPage, createNewsPage, NotionConfigError } from "@/lib/notion";

export const maxDuration = 30;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 기사를 Notion 데이터베이스에 저장한다. 이미 저장된 기사는 새로 만들지 않는다.
export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/news/[id]/notion">,
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
  }

  const [article] = await db
    .select()
    .from(articles)
    .where(and(eq(articles.id, id), eq(articles.userId, userId)));
  if (!article) {
    return NextResponse.json({ error: "기사를 찾을 수 없습니다." }, { status: 404 });
  }
  if (article.notionPageId) {
    return NextResponse.json({ notionPageId: article.notionPageId, alreadySaved: true });
  }

  try {
    let categoryName: string | null = null;
    if (article.categoryId) {
      const [category] = await db
        .select({ name: categories.name })
        .from(categories)
        .where(and(eq(categories.id, article.categoryId), eq(categories.userId, userId)));
      categoryName = category?.name ?? null;
    }

    const pageId = await createNewsPage({
      title: article.titleKo,
      summary: article.summaryKo,
      url: article.url,
      categoryName,
      publishedAt: article.publishedAt,
    });

    // 동시 요청이 겹쳤다면 먼저 기록한 쪽만 남기고, 늦은 쪽의 페이지는 휴지통으로 보낸다.
    const [updated] = await db
      .update(articles)
      .set({ notionPageId: pageId })
      .where(
        and(
          eq(articles.id, id),
          eq(articles.userId, userId),
          isNull(articles.notionPageId),
        ),
      )
      .returning({ id: articles.id });

    if (!updated) {
      await archiveNewsPage(pageId).catch(() => {});
      const [current] = await db
        .select({ notionPageId: articles.notionPageId })
        .from(articles)
        .where(and(eq(articles.id, id), eq(articles.userId, userId)));
      return NextResponse.json({
        notionPageId: current?.notionPageId ?? null,
        alreadySaved: true,
      });
    }

    return NextResponse.json({ notionPageId: pageId }, { status: 201 });
  } catch (error) {
    console.error("[news/notion] 저장 실패", error);
    const message =
      error instanceof NotionConfigError
        ? "Notion 연동 설정이 되어 있지 않습니다. 관리자에게 문의해 주세요."
        : "Notion에 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
