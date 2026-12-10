import Link from "next/link";

// kind: none = 기사가 하나도 없음, filtered = 선택한 카테고리에 기사가 없음
export function EmptyState({
  kind,
  hasCategories,
}: {
  kind: "none" | "filtered";
  hasCategories: boolean;
}) {
  const filtered = kind === "filtered";

  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center dark:border-slate-700">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-10 text-slate-300 dark:text-slate-600"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 5h13a2 2 0 0 1 2 2v12H6a2 2 0 0 1-2-2V5Z" />
        <path d="M19 9h1a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2" />
        <path d="M8 9h7M8 13h7M8 16h4" />
      </svg>
      <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        {filtered ? "이 카테고리에 해당하는 뉴스가 없습니다" : "아직 수집된 뉴스가 없습니다"}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {filtered
          ? "다른 카테고리를 선택하거나 전체 뉴스를 확인해 보세요."
          : hasCategories
            ? "뉴스 가져오기 기능이 준비되면 수집한 기사가 여기에 카드로 표시됩니다."
            : "카테고리와 뉴스 가져오기 기능이 준비되면 수집한 기사가 여기에 카드로 표시됩니다."}
      </p>
      {filtered && (
        <Link
          href="/dashboard"
          className="mt-5 inline-flex min-h-9 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          전체 보기
        </Link>
      )}
    </div>
  );
}
