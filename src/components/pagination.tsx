import Link from "next/link";
import { LinkPending } from "@/components/link-pending";

const BASE =
  "inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";
const IDLE =
  "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800";
const CURRENT =
  "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500";
const DISABLED =
  "cursor-not-allowed border-slate-200 bg-white text-slate-400 opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600";

// 주변 페이지 수: 현재 페이지 앞뒤로 이만큼씩 보여준다.
const SIBLINGS = 2;

// 항상 첫/마지막 페이지와 현재 페이지 앞뒤 SIBLINGS개를 보여주고,
// 번호가 이어지지 않는 구간에만 말줄임(…)을 넣는다(이어지면 생략).
function pageItems(page: number, total: number): (number | "gap")[] {
  const set = new Set([1, total]);
  for (let n = page - SIBLINGS; n <= page + SIBLINGS; n++) set.add(n);
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) items.push("gap");
    items.push(n);
  });
  return items;
}

export function Pagination({
  page,
  totalPages,
  category,
}: {
  page: number;
  totalPages: number;
  // 현재 카테고리 필터(쿼리 값). 페이지를 넘겨도 유지한다.
  category: string | null;
}) {
  if (totalPages <= 1) return null;

  const href = (p: number) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/dashboard?${qs}` : "/dashboard";
  };

  return (
    <nav aria-label="페이지" className="flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className={`${BASE} ${IDLE}`}>
          이전
        </Link>
      ) : (
        <span aria-disabled="true" className={`${BASE} ${DISABLED}`}>
          이전
        </span>
      )}

      {pageItems(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-label={`${item}페이지`}
            aria-current={item === page ? "page" : undefined}
            className={`${BASE} ${item === page ? CURRENT : IDLE}`}
          >
            {item}
            {item !== page && <LinkPending />}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link href={href(page + 1)} className={`${BASE} ${IDLE}`}>
          다음
        </Link>
      ) : (
        <span aria-disabled="true" className={`${BASE} ${DISABLED}`}>
          다음
        </span>
      )}
    </nav>
  );
}
