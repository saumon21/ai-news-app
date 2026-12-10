import Link from "next/link";
import type { Category } from "@/db/schema";
import { LinkPending } from "@/components/link-pending";
import { getCategoryColor } from "@/lib/category-colors";

export const UNCATEGORIZED = "uncategorized";

const chipBase =
  "inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";
const chipIdle =
  "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800";
const chipActive =
  "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500";

function Chip({
  href,
  active,
  color,
  children,
}: {
  href: string;
  active: boolean;
  // 생략하면 중립 스타일('전체' 칩)
  color?: { chip: string; chipActive: string };
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${chipBase} ${
        active ? (color?.chipActive ?? chipActive) : (color?.chip ?? chipIdle)
      }`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}

export function CategoryBar({
  categories,
  selected,
  showUncategorized,
}: {
  categories: Category[];
  selected: string | null;
  showUncategorized: boolean;
}) {
  return (
    <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
      <Chip href="/dashboard" active={selected === null}>
        전체
      </Chip>
      {categories.map((c) => (
        <Chip
          key={c.id}
          href={`/dashboard?category=${c.id}`}
          active={selected === c.id}
          color={getCategoryColor(c.name)}
        >
          {c.name}
        </Chip>
      ))}
      {showUncategorized && (
        <Chip
          href={`/dashboard?category=${UNCATEGORIZED}`}
          active={selected === UNCATEGORIZED}
          color={getCategoryColor(null)}
        >
          미분류
        </Chip>
      )}
      {/* 카테고리 추가 API/폼은 아직 없어 비활성 상태로 자리만 둔다. */}
      <button
        type="button"
        disabled
        title="준비 중"
        className="inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:text-slate-400"
      >
        <span aria-hidden>＋</span> 카테고리 추가
      </button>
    </nav>
  );
}
