"use client";

import { useLinkStatus } from "next/link";

// <Link> 안에 두면 이동 중일 때만 작은 스피너를 보여준다.
export function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden
      className="ml-1.5 inline-block size-3 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}
