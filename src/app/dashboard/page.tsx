import { auth } from "@clerk/nextjs/server";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { Suspense } from "react";
import { CategoryBar, UNCATEGORIZED } from "@/components/category-bar";
import { NewsCard } from "@/components/news-card";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";

export const metadata = { title: "대시보드 · AI 뉴스 수집기" };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense
      fallback={<p className="m-auto text-slate-500">불러오는 중…</p>}
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  // proxy.ts가 미로그인 접근을 막지만, 쿼리 스코프용으로 userId는 직접 확인한다.
  const { userId } = await auth();
  if (!userId) return null;

  const raw = (await searchParams).category;
  const param = Array.isArray(raw) ? raw[0] : raw;

  const userCategories = await db
    .select()
    .from(categories)
    .where(eq(categories.userId, userId))
    .orderBy(asc(categories.createdAt));

  // 존재하는 카테고리 id 또는 '미분류'만 필터로 인정한다.
  const selected =
    param === UNCATEGORIZED
      ? UNCATEGORIZED
      : param && UUID_RE.test(param) && userCategories.some((c) => c.id === param)
        ? param
        : null;

  const filter =
    selected === UNCATEGORIZED
      ? isNull(articles.categoryId)
      : selected
        ? eq(articles.categoryId, selected)
        : undefined;

  const [rows, uncategorized] = await Promise.all([
    db
      .select()
      .from(articles)
      .where(and(eq(articles.userId, userId), filter))
      // 최신 발행순. 발행일이 없는 기사는 뒤로 보낸다.
      .orderBy(sql`${articles.publishedAt} desc nulls last`, desc(articles.createdAt)),
    db
      .select({ id: articles.id })
      .from(articles)
      .where(and(eq(articles.userId, userId), isNull(articles.categoryId)))
      .limit(1),
  ]);

  const nameById = new Map(userCategories.map((c) => [c.id, c.name]));

  return (
    <main className="flex-1 bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          대시보드
        </h1>

        <CategoryBar
          categories={userCategories}
          selected={selected}
          showUncategorized={uncategorized.length > 0 || selected === UNCATEGORIZED}
        />

        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-16 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {selected
              ? "이 카테고리에 해당하는 뉴스가 없습니다."
              : "아직 수집된 뉴스가 없습니다. 상단의 ‘뉴스 가져오기’를 눌러 시작하세요."}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((article) => (
              <li key={article.id}>
                <NewsCard
                  article={article}
                  categoryName={
                    article.categoryId
                      ? (nameById.get(article.categoryId) ?? null)
                      : null
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
