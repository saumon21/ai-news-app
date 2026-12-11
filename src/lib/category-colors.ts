// 카테고리별 파스텔 색상. Tailwind가 클래스를 정적으로 찾으므로 전체 클래스명을 그대로 적는다.
export type CategoryColor = {
  /** 카드의 카테고리 배지 */
  badge: string;
  /** 카테고리 칩 (비선택) */
  chip: string;
  /** 카테고리 칩 (선택) */
  chipActive: string;
};

function color(
  badge: string,
  chip: string,
  chipActive: string,
): CategoryColor {
  return { badge, chip, chipActive };
}

const blue = color(
  "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900",
  "border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500",
);
const green = color(
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900",
  "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500",
);
const purple = color(
  "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  "border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300 dark:hover:bg-violet-900",
  "border-violet-600 bg-violet-600 text-white dark:border-violet-500 dark:bg-violet-500",
);
const orange = color(
  "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  "border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300 dark:hover:bg-orange-900",
  "border-orange-600 bg-orange-600 text-white dark:border-orange-500 dark:bg-orange-500",
);
const gray = color(
  "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
  "border-slate-600 bg-slate-600 text-white dark:border-slate-500 dark:bg-slate-500",
);
const lightGray = color(
  "bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-400",
  "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800",
  "border-slate-500 bg-slate-500 text-white dark:border-slate-400 dark:bg-slate-400 dark:text-slate-900",
);

// 기본 카테고리는 이름으로 고정 매핑한다.
const BY_NAME: Record<string, CategoryColor> = {
  "모델/연구": blue,
  "제품/서비스": green,
  "투자/비즈니스": purple,
  "규제/윤리": orange,
  기타: gray,
};

// 사용자가 추가한 카테고리용 색. assignCategoryColors가 생성 순서대로 나눠 준다.
// 기본 5색·회색과 겹치지 않는 색만 쓴다.
const FALLBACK: CategoryColor[] = [
  color(
    "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300 dark:hover:bg-rose-900",
    "border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-500",
  ),
  color(
    "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
    "border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-300 dark:hover:bg-teal-900",
    "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500",
  ),
  color(
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300 dark:hover:bg-amber-900",
    "border-amber-600 bg-amber-600 text-white dark:border-amber-500 dark:bg-amber-500",
  ),
  color(
    "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300",
    "border-cyan-200 bg-cyan-50 text-cyan-800 hover:bg-cyan-100 dark:border-cyan-900 dark:bg-cyan-950 dark:text-cyan-300 dark:hover:bg-cyan-900",
    "border-cyan-600 bg-cyan-600 text-white dark:border-cyan-500 dark:bg-cyan-500",
  ),
  color(
    "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
    "border-pink-200 bg-pink-50 text-pink-800 hover:bg-pink-100 dark:border-pink-900 dark:bg-pink-950 dark:text-pink-300 dark:hover:bg-pink-900",
    "border-pink-600 bg-pink-600 text-white dark:border-pink-500 dark:bg-pink-500",
  ),
  color(
    "bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300",
    "border-lime-200 bg-lime-50 text-lime-800 hover:bg-lime-100 dark:border-lime-900 dark:bg-lime-950 dark:text-lime-300 dark:hover:bg-lime-900",
    "border-lime-600 bg-lime-600 text-white dark:border-lime-500 dark:bg-lime-500",
  ),
];

/**
 * 카테고리 이름 → 색 매핑. 기본 카테고리는 고정 색, 사용자가 추가한 카테고리는
 * 생성 순서대로 추가 색을 하나씩 받아 서로 겹치지 않는다(색 수를 넘으면 순환).
 * `names`는 생성순으로 넘긴다.
 */
export function assignCategoryColors(
  names: string[],
): Map<string, CategoryColor> {
  const map = new Map<string, CategoryColor>();
  let custom = 0;
  for (const name of names) {
    const fixed = BY_NAME[name];
    if (fixed) {
      map.set(name, fixed);
    } else {
      map.set(name, FALLBACK[custom % FALLBACK.length]);
      custom += 1;
    }
  }
  return map;
}

/** 이름이 null이면 '미분류'(연회색). `colors`에 없는 이름은 해시로 고른다. */
export function getCategoryColor(
  name: string | null,
  colors?: Map<string, CategoryColor>,
): CategoryColor {
  if (name === null) return lightGray;
  const assigned = colors?.get(name) ?? BY_NAME[name];
  if (assigned) return assigned;

  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0;
  return FALLBACK[hash % FALLBACK.length];
}
