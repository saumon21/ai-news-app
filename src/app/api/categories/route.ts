import { auth } from "@clerk/nextjs/server";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { getOrSeedCategories } from "@/lib/categories";
import {
  CATEGORY_DESCRIPTION_MAX as DESCRIPTION_MAX,
  CATEGORY_NAME_MAX as NAME_MAX,
} from "@/lib/category-limits";

// Claude 프롬프트가 무한정 길어지지 않도록 사용자당 카테고리 수를 제한한다.
const MAX_CATEGORIES = 30;
// '미분류'는 카테고리가 없는 기사를 가리키는 예약어다.
const RESERVED = new Set(["미분류", "uncategorized"]);

function normalize(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  // 줄바꿈·연속 공백을 정리한다(이름·설명은 Claude 프롬프트에도 들어간다).
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > 0 && text.length <= max ? text : null;
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(categories)
    .where(eq(categories.userId, userId))
    .orderBy(asc(categories.createdAt));
  return NextResponse.json({ categories: rows });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    name?: unknown;
    description?: unknown;
  } | null;

  const name = normalize(body?.name, NAME_MAX);
  if (!name) {
    return NextResponse.json(
      { error: `카테고리 이름을 1~${NAME_MAX}자로 입력해 주세요.` },
      { status: 400 },
    );
  }
  if (RESERVED.has(name.toLowerCase())) {
    return NextResponse.json(
      { error: "‘미분류’는 사용할 수 없는 이름입니다." },
      { status: 400 },
    );
  }

  const rawDescription =
    typeof body?.description === "string" ? body.description.trim() : "";
  const description = rawDescription
    ? normalize(rawDescription, DESCRIPTION_MAX)
    : null;
  if (rawDescription && !description) {
    return NextResponse.json(
      { error: `설명은 ${DESCRIPTION_MAX}자 이내로 입력해 주세요.` },
      { status: 400 },
    );
  }

  try {
    // 기본 카테고리가 아직 없다면 먼저 복사해 둔다(첫 접근이 '추가'여도 기본 5개 유지).
    const existing = await getOrSeedCategories(userId);

    if (existing.length >= MAX_CATEGORIES) {
      return NextResponse.json(
        { error: `카테고리는 최대 ${MAX_CATEGORIES}개까지 만들 수 있습니다.` },
        { status: 400 },
      );
    }
    // 대소문자만 다른 이름도 중복으로 본다(DB 유니크 제약은 정확히 같은 이름만 막는다).
    if (existing.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json(
        { error: "이미 같은 이름의 카테고리가 있습니다." },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(categories)
      .values({ userId, name, description })
      .onConflictDoNothing({ target: [categories.userId, categories.name] })
      .returning();

    if (!created) {
      return NextResponse.json(
        { error: "이미 같은 이름의 카테고리가 있습니다." },
        { status: 409 },
      );
    }
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("[categories] 추가 실패", error);
    return NextResponse.json(
      { error: "카테고리를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }
}
