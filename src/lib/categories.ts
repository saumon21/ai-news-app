import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, type Category } from "@/db/schema";

// 사용자의 최초 접근 시 복사해 주는 기본 카테고리. description은 Claude 분류 힌트다.
const DEFAULT_CATEGORIES = [
  {
    name: "모델/연구",
    description: "새 AI 모델 공개, 성능 벤치마크, 연구 논문, 기술적 돌파구",
  },
  {
    name: "제품/서비스",
    description: "AI 제품·기능 출시, 앱과 서비스 업데이트, 기업의 AI 도입 사례",
  },
  {
    name: "투자/비즈니스",
    description: "투자 유치, 인수합병, 기업 실적, 시장 동향, 인력·조직 소식",
  },
  {
    name: "규제/윤리",
    description: "AI 관련 법·정책·규제, 소송, 저작권, 안전성·윤리 논쟁",
  },
  {
    name: "기타",
    description: "위 분류에 맞지 않는 AI 관련 소식",
  },
];

// 사용자 카테고리를 돌려주고, 하나도 없으면 기본 카테고리를 복사해 넣는다.
export async function getOrSeedCategories(userId: string): Promise<Category[]> {
  const existing = await db
    .select()
    .from(categories)
    .where(eq(categories.userId, userId));
  if (existing.length > 0) return existing;

  // 동시 요청이 겹쳐도 (user_id, name) 유니크 제약으로 중복 없이 하나만 들어간다.
  await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES.map((c) => ({ ...c, userId })))
    .onConflictDoNothing({ target: [categories.userId, categories.name] });

  return db.select().from(categories).where(eq(categories.userId, userId));
}
