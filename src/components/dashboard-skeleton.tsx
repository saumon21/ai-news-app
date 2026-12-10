// 실제 화면과 같은 구조(제목 · 칩 줄 · 카드 그리드)의 로딩 스켈레톤.
const bar = "rounded bg-slate-200 dark:bg-slate-800";

export function DashboardSkeleton() {
  return (
    <main
      className="flex-1 bg-slate-50 dark:bg-slate-950"
      aria-busy="true"
      aria-label="뉴스를 불러오는 중"
    >
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className={`h-8 w-32 ${bar}`} />

        <div className="flex gap-2 overflow-hidden">
          {[16, 24, 28, 24, 20, 32].map((w, i) => (
            <div
              key={i}
              className={`h-9 shrink-0 rounded-full ${bar}`}
              style={{ width: `${w * 4}px` }}
            />
          ))}
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <li
              key={i}
              className="flex h-56 flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div className={`h-5 w-20 rounded-full ${bar}`} />
                <div className={`h-4 w-24 ${bar}`} />
              </div>
              <div className={`mt-4 h-5 w-11/12 ${bar}`} />
              <div className={`mt-2 h-5 w-2/3 ${bar}`} />
              <div className={`mt-4 h-3.5 w-full ${bar}`} />
              <div className={`mt-2 h-3.5 w-full ${bar}`} />
              <div className={`mt-2 h-3.5 w-3/4 ${bar}`} />
              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className={`h-4 w-20 ${bar}`} />
                <div className={`h-4 w-16 ${bar}`} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
