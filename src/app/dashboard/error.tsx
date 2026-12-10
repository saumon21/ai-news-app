"use client";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-16 dark:bg-slate-950">
      <div
        role="alert"
        className="w-full max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950"
      >
        <h1 className="text-base font-semibold text-red-700 dark:text-red-300">
          뉴스를 불러오지 못했습니다
        </h1>
        <p className="mt-2 text-sm text-red-700/80 dark:text-red-300/80">
          일시적인 문제일 수 있습니다. 잠시 후 다시 시도해 주세요.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 inline-flex min-h-9 items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          다시 시도
        </button>
      </div>
    </main>
  );
}
