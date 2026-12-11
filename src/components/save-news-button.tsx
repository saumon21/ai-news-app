"use client";

import { useState } from "react";

// 클릭하면 Notion에 저장하고, 완료되면 '저장됨'으로 바뀐다. 실패하면 같은 버튼으로 재시도한다.
export function SaveNewsButton({
  articleId,
  initiallySaved,
}: {
  articleId: string;
  initiallySaved: boolean;
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/news/${articleId}/notion`, { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "저장하지 못했습니다. 다시 시도해 주세요.");
        return;
      }
      setSaved(true);
    } catch {
      setError("네트워크 오류로 저장하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-h-9 items-center rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
      >
        ✓ 저장됨
      </button>
    );
  }

  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={saving}
        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-indigo-200 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950"
      >
        {saving && (
          <span
            aria-hidden
            className="inline-block size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {saving ? "저장 중…" : error ? "다시 시도" : "뉴스 저장"}
      </button>
      {error && (
        <span role="alert" className="max-w-48 text-right text-xs text-red-600 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}
