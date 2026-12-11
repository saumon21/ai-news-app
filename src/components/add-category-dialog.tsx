"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  CATEGORY_DESCRIPTION_MAX,
  CATEGORY_NAME_MAX,
} from "@/lib/category-limits";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100";

export function AddCategoryDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [isRefreshing, startTransition] = useTransition();

  function open() {
    setName("");
    setDescription("");
    setError(null);
    dialogRef.current?.showModal();
    nameRef.current?.focus();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("카테고리 이름을 입력해 주세요.");
      nameRef.current?.focus();
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, description }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "카테고리를 추가하지 못했습니다.");
        nameRef.current?.focus();
        return;
      }
      close();
      // 서버 컴포넌트(칩 목록)를 다시 렌더해 즉시 반영한다.
      startTransition(() => router.refresh());
    } catch {
      setError("네트워크 오류로 추가하지 못했습니다. 연결을 확인해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        disabled={isRefreshing}
        className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-500 hover:border-indigo-500 hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-400"
      >
        <span aria-hidden>＋</span> 카테고리 추가
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="add-category-title"
        onClick={(e) => {
          // 배경(backdrop) 클릭 시 닫는다.
          if (e.target === dialogRef.current && !saving) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          <h2 id="add-category-title" className="text-lg font-semibold">
            카테고리 추가
          </h2>

          <div>
            <label htmlFor="category-name" className="text-sm font-medium">
              이름
            </label>
            <input
              ref={nameRef}
              id="category-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={CATEGORY_NAME_MAX}
              required
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "category-error" : undefined}
              placeholder="예: 로보틱스"
              className={inputClass}
            />
            {error && (
              <p
                id="category-error"
                role="alert"
                className="mt-1 text-xs text-red-600 dark:text-red-400"
              >
                {error}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="category-description" className="text-sm font-medium">
              설명 <span className="font-normal text-slate-500">(선택)</span>
            </label>
            <textarea
              id="category-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={CATEGORY_DESCRIPTION_MAX}
              rows={2}
              placeholder="Claude가 기사를 분류할 때 참고합니다. 예: 로봇·자율주행 관련 소식"
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={saving}
              className="min-h-9 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              {saving && (
                <span
                  aria-hidden
                  className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                />
              )}
              {saving ? "추가 중…" : "추가"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
