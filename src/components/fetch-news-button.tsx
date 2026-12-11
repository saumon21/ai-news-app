"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "success"; added: number; enrichFailed: number; failedSources: string[] }
  | { kind: "error"; message: string };

export function FetchNewsButton() {
  const router = useRouter();
  const [isFetching, setIsFetching] = useState(false);
  const [isRefreshing, startTransition] = useTransition();
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const loading = isFetching || isRefreshing;

  async function handleClick() {
    setIsFetching(true);
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/news/fetch", { method: "POST" });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setStatus({
          kind: "error",
          message:
            data?.error ??
            "뉴스를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        });
        return;
      }

      setStatus({
        kind: "success",
        added: data.added,
        enrichFailed: data.enrichFailed ?? 0,
        failedSources: data.failedSources ?? [],
      });
      // 서버 컴포넌트(기사 목록)를 다시 렌더한다.
      startTransition(() => router.refresh());
    } catch {
      setStatus({
        kind: "error",
        message: "네트워크 오류로 뉴스를 가져오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.",
      });
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
      >
        {loading && (
          <span
            aria-hidden
            className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {loading ? "가져오는 중…" : "뉴스 가져오기"}
      </button>

      {status.kind === "success" && (
        <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
          {status.added > 0 ? `신규 ${status.added}건` : "새 기사가 없습니다"}
          {status.enrichFailed > 0 &&
            ` · ${status.enrichFailed}건은 번역에 실패해 원문으로 저장했습니다`}
          {status.failedSources.length > 0 &&
            ` · 일부 소스(${status.failedSources.join(", ")})를 가져오지 못했습니다`}
        </p>
      )}
      {status.kind === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {status.message}
        </p>
      )}
    </div>
  );
}
