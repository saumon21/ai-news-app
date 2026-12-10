# UI 가이드 — AI 뉴스 수집기

해외 AI 뉴스를 한국어 카드로 보여주는 개인용 대시보드의 UI 기준 문서. 스택은 Next.js App Router + Tailwind CSS 4이며, 기능 범위는 `PRD.md`를 따른다. 모든 UI 문구는 한국어.

## 1. 디자인 원칙

- **읽기 우선:** 장식보다 가독성. 여백을 넉넉히 두고 텍스트 대비를 충분히 확보한다.
- **절제된 색:** 중립 회색(slate) 바탕에 포인트 색(indigo) 하나만 사용한다. 카테고리 배지·칩만 카테고리별 파스텔 색으로 구분하고, 그 외에는 색을 늘리지 않는다.
- **일관성:** 간격은 4px 배수(Tailwind 기본 스케일), 모서리는 `rounded-xl`(카드) / `rounded-full`(칩·배지) / `rounded-lg`(버튼·입력)로 통일한다.
- **반응형:** 모바일 우선. 카드 그리드는 1열 → 2열 → 3열로 확장한다.

## 2. 디자인 토큰

Tailwind 기본 팔레트를 그대로 쓰고, 별도 커스텀 색은 만들지 않는다.

| 용도 | 라이트 | 다크 |
| --- | --- | --- |
| 페이지 배경 | `bg-slate-50` | `dark:bg-slate-950` |
| 카드/헤더 표면 | `bg-white` | `dark:bg-slate-900` |
| 테두리 | `border-slate-200` | `dark:border-slate-800` |
| 본문 텍스트 | `text-slate-900` | `dark:text-slate-100` |
| 보조 텍스트 | `text-slate-500` | `dark:text-slate-400` |
| 포인트(주요 버튼·선택 칩) | `bg-indigo-600 text-white` (hover `bg-indigo-700`) | `dark:bg-indigo-500` |
| 오류 | `text-red-600` / `bg-red-50` | `dark:text-red-400` / `dark:bg-red-950` |
| 성공(Notion 저장 완료) | `text-emerald-600` | `dark:text-emerald-400` |

### 카테고리 색상

카테고리마다 서로 다른 파스텔톤을 써서 배지와 칩을 한눈에 구분한다. 구현은 `src/lib/category-colors.ts`의 `getCategoryColor(name)`이 단일 출처이며, 카드 배지와 상단 칩이 같은 색을 공유한다.

| 카테고리 | 색 | 배지 (라이트) | 칩 비선택 (라이트) | 칩 선택 (라이트) |
| --- | --- | --- | --- | --- |
| 모델/연구 | 파랑 | `bg-blue-100 text-blue-800` | `border-blue-200 bg-blue-50 text-blue-800` | `border-blue-600 bg-blue-600 text-white` |
| 제품/서비스 | 초록 | `bg-emerald-100 text-emerald-800` | `border-emerald-200 bg-emerald-50 text-emerald-800` | `border-emerald-600 bg-emerald-600 text-white` |
| 투자/비즈니스 | 보라 | `bg-violet-100 text-violet-800` | `border-violet-200 bg-violet-50 text-violet-800` | `border-violet-600 bg-violet-600 text-white` |
| 규제/윤리 | 주황 | `bg-orange-100 text-orange-800` | `border-orange-200 bg-orange-50 text-orange-800` | `border-orange-600 bg-orange-600 text-white` |
| 기타 | 회색 | `bg-slate-200 text-slate-700` | `border-slate-300 bg-slate-100 text-slate-700` | `border-slate-600 bg-slate-600 text-white` |
| 미분류 | 연회색 | `bg-slate-100 text-slate-500` | `border-slate-200 bg-slate-50 text-slate-500` | `border-slate-500 bg-slate-500 text-white` |

- 다크 모드: 배지·칩 배경은 `dark:bg-{색}-950`, 글자는 `dark:text-{색}-300`, 테두리는 `dark:border-{색}-900`, 선택 칩은 `dark:bg-{색}-500`을 쓴다(미분류는 `slate-900`/`slate-400`).
- 위 5개 이름은 **이름으로 고정 매핑**한다. 사용자가 추가한 카테고리는 이름 해시로 rose · teal · amber · cyan · pink · lime 중 하나를 골라(같은 이름은 항상 같은 색) 기본 색·회색과 겹치지 않게 한다.
- **전체** 칩은 카테고리 색을 쓰지 않고 중립 스타일(비선택 흰색, 선택 indigo)을 유지한다.
- Tailwind는 클래스를 정적으로 찾으므로 `bg-${color}-100`처럼 동적으로 조합하지 말고 전체 클래스명을 그대로 적는다.
- 글자색은 `-800`(다크는 `-300`)로 두어 파스텔 배경에서도 대비 4.5:1 이상을 지킨다. 연회색(미분류)만 의도적으로 낮은 강조이며 `slate-500`을 넘기지 않는다.

- **폰트:** `layout.tsx`의 Geist(`--font-geist-sans`)를 쓰되 한글은 시스템 폰트로 폴백한다. `globals.css`의 `body { font-family: Arial… }`는 `font-sans`(`--font-sans`)로 교체해 토큰과 일치시킬 것.
- **타입 스케일:**
  - 페이지 제목 `text-2xl font-bold`
  - 카드 제목 `text-base font-semibold leading-snug`
  - 본문/요약 `text-sm leading-relaxed text-slate-600 dark:text-slate-300`
  - 메타 정보(출처·날짜) `text-xs text-slate-500`
- **다크 모드:** `prefers-color-scheme`을 따르며 위 표의 `dark:` 클래스를 함께 지정한다.
- **포커스:** 모든 상호작용 요소에 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`를 적용한다.

## 3. 레이아웃

```
┌──────────────────────────────────────────────┐
│ 헤더: AI 뉴스 수집기              [뉴스 가져오기] [사용자] │
├──────────────────────────────────────────────┤
│ 카테고리: [전체] [모델/연구] [제품/서비스] … [＋ 카테고리 추가] │
│ 상태줄: 신규 N건 · 오류 메시지                         │
│ ┌────────┐ ┌────────┐ ┌────────┐             │
│ │ 뉴스 카드 │ │ 뉴스 카드 │ │ 뉴스 카드 │             │
│ └────────┘ └────────┘ └────────┘             │
└──────────────────────────────────────────────┘
```

- 페이지 래퍼: `min-h-screen bg-slate-50 dark:bg-slate-950`
- 콘텐츠 컨테이너: `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8`
- 섹션 간 세로 간격: `space-y-6`, 본문 상하 패딩 `py-8`

## 4. 컴포넌트

### 4.1 헤더

- `sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80`
- 내부: `flex h-16 items-center justify-between`
- 좌측: 앱 이름 **AI 뉴스 수집기**(홈 링크) 오른쪽에 **대시보드** 링크(`text-sm text-zinc-600 hover:text-zinc-900`)를 둔다.
- 우측: **뉴스 가져오기** 버튼(주요 버튼) + Clerk `UserButton`. 카테고리 관리 화면 링크는 `text-sm text-slate-600 hover:text-slate-900`로 버튼 왼쪽에 둔다.

### 4.2 뉴스 가져오기 버튼

- 주요 버튼: `inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60`
- 로딩 중: `disabled`, 라벨 "가져오는 중…", 좌측에 `animate-spin` 스피너.
- 완료 후 상태줄에 "신규 N건" 표시(신규 0건이면 "새 기사가 없습니다"). 실패 시 오류 메시지(4.6).

### 4.3 카테고리 바 (카드 목록 위)

카드 목록 바로 위에 가로로 나열하고, **마지막에 카테고리 추가 버튼**을 둔다.

- 컨테이너: `flex flex-wrap items-center gap-2`. 모바일에서도 가로 스크롤 없이 **줄바꿈**으로 펼치고, 칩이 많으면 아래로 늘어나 페이지 세로 스크롤로 본다. 칩과 추가 버튼은 `shrink-0 whitespace-nowrap`로 글자가 칩 안에서 줄바꿈되지 않게 한다.
- 칩 높이는 `min-h-9`(36px)로 맞춘다. 칩을 누르면 이동하는 동안 칩 안에 작은 스피너(`LinkPending`, `useLinkStatus`)를 보여 즉시 반응을 준다.
- 첫 칩은 항상 **전체**, 이어서 사용자 카테고리 순서대로, 필요 시 **미분류** 칩(해당 기사가 있을 때만). 칩 색은 같은 카테고리의 카드 배지 색과 같다.
- 칩(링크 `<Link href="?category=ID">`로 구현해 선택 상태를 URL 쿼리로 유지):
  - 공통: `inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors`
  - **전체** 칩: 비선택 `border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300`, 선택 `border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500`
  - **카테고리·미분류** 칩: "카테고리 색상" 표의 색을 쓴다. 비선택은 파스텔 배경(`-50`)+같은 계열 글자·테두리, 선택은 같은 계열의 진한 면(`-600`)+흰 글자. 선택 칩에는 `aria-current="page"`를 붙인다.
  - 선택적으로 건수 표시: `ml-1.5 text-xs opacity-70`
- **카테고리 추가 버튼**(목록 맨 끝):
  - 기능(`POST /api/categories`)이 구현되기 전에는 `disabled` 상태로 자리만 두고 `disabled:cursor-not-allowed disabled:opacity-60`을 적용한다.
  - 점선 칩 형태로 일반 칩과 구분: `inline-flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-500 hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-600`
  - 라벨: `＋ 카테고리 추가` (아이콘 `+` 16px + 텍스트). 모바일에서도 텍스트를 유지한다.
  - 클릭 시 이름(필수)·설명(선택, Claude 분류 힌트) 입력 폼을 인라인 팝오버 또는 모달로 연다. 저장 즉시 칩 목록에 반영한다(`POST /api/categories`).
  - 입력 폼: 라벨 `text-sm font-medium`, 입력 `rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline-indigo-500`, 하단에 [취소](보조 버튼)·[추가](주요 버튼). 이름 중복 시 필드 아래 `text-xs text-red-600`로 안내.
- 수정·삭제는 이 바에서 하지 않고 별도 카테고리 관리 화면에서 한다.

### 4.4 뉴스 카드

- 그리드: `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3`
- 카드: `flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900`
- 구성(위→아래):
  1. **상단 줄:** 카테고리 배지(좌) · 발행일(우, 메타 스타일). `flex items-center justify-between gap-2`. 배지는 `min-w-0 max-w-[60%]` + 글자 `truncate`, 날짜는 `shrink-0`으로 이름이 길어도 날짜를 밀어내지 않게 한다.
  2. **제목(한국어):** `mt-3 text-base font-semibold leading-snug text-slate-900 dark:text-slate-100`, 최대 2줄 `line-clamp-2`, 긴 단어는 `break-words`. 원문 제목은 `title` 속성(툴팁)에 둔다.
  3. **요약(2~3문장):** `mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300`, 최대 4줄 `line-clamp-4`, `break-words`.
  4. **하단 줄**(`mt-auto pt-4`, 위에 `border-t border-slate-100 dark:border-slate-800` 구분선): 출처(좌, `min-w-0 truncate text-xs text-slate-500`) · 액션(우, `shrink-0`). `gap-3`을 두어 좁은 화면에서도 한 줄에 들어가고, 출처만 말줄임된다.
- **카테고리 배지:** `inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium` + "카테고리 색상" 표의 배지 색(예: 모델/연구 `bg-blue-100 text-blue-800`). 미분류는 연회색(`bg-slate-100 text-slate-500`). 상단 카테고리 칩과 같은 색을 쓴다.
- **원문 링크:** 텍스트 링크 "원문 보기 ↗", `text-sm text-slate-600 hover:text-indigo-600`. 터치 영역은 `inline-flex min-h-9 items-center`(36px)로 확보하고 `-my-1.5 py-1.5`로 카드 높이는 늘리지 않는다. `target="_blank" rel="noopener noreferrer"`.
- **Notion 버튼:** 보조 버튼 `rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800`
  - 기본: "Notion에 저장"
  - 저장 중: 비활성 + "저장 중…"
  - 저장 완료(`notion_page_id` 존재): 버튼 대신 `text-sm font-medium text-emerald-600`의 "✓ 저장됨", 재클릭 불가.
  - 실패: 카드 하단에 `text-xs text-red-600` 오류 문구 + 버튼 라벨 "다시 시도".

### 4.5 빈 상태 / 로딩 / 오류

- **기사 없음(`EmptyState` `kind="none"`):** 카드 영역 중앙, `flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center`. 구성은 아이콘(`size-10 text-slate-300`) → 제목(`text-base font-semibold`) → 설명(`text-sm text-slate-500`, `max-w-sm`). 제목 "아직 수집된 뉴스가 없습니다". 설명은 **현재 존재하는 기능만** 안내한다. 가져오기 버튼이 구현되기 전에는 "뉴스 가져오기 기능이 준비되면 …", 버튼이 생기면 "상단의 ‘뉴스 가져오기’를 눌러 시작하세요."로 바꾼다. 카테고리가 하나도 없으면 설명에 카테고리도 함께 언급한다.
- **필터 결과 없음(`kind="filtered"`):** 제목 "이 카테고리에 해당하는 뉴스가 없습니다", 설명 "다른 카테고리를 선택하거나 전체 뉴스를 확인해 보세요." 아래에 **전체 보기** 보조 버튼(링크 `/dashboard`)을 둔다.
- **초기 로딩(`DashboardSkeleton`):** 실제 화면과 같은 구조로 제목 · 칩 줄 · 카드 6개의 스켈레톤을 그린다(`animate-pulse`, `bg-slate-200 dark:bg-slate-800`, 카드는 `h-56`, 같은 그리드·패딩). 루트에 `aria-busy="true"`. `page.tsx`의 Suspense fallback과 `loading.tsx`가 같은 컴포넌트를 쓴다.
- **필터 전환 중:** 같은 페이지에서 쿼리만 바뀌면 fallback이 다시 뜨지 않으므로 칩의 `LinkPending` 스피너로 반응을 준다.
- **조회 실패(`error.tsx`):** `role="alert"`, `rounded-xl border border-red-200 bg-red-50 p-6 text-center`. 제목 "뉴스를 불러오지 못했습니다", 설명 한 문장, **다시 시도** 버튼(`reset()`, `bg-red-600 text-white`, `min-h-9`).
- **페이지 나누기:** 목록은 최신순으로 한 페이지에 9건(`PAGE_SIZE`)씩 보여준다. 카드 그리드 아래 가운데에 `Pagination`(`<nav aria-label="페이지">`)을 두고, 이전 · 번호 · 다음 순으로 나열한다. 번호는 항상 첫/마지막 페이지와 현재 페이지 앞뒤 2개씩을 보여주고, 이들이 이어지지 않는 구간에만 …을 넣는다(이어지면 …을 생략). 현재 페이지는 indigo 면 + `aria-current="page"`, 첫/마지막 페이지의 이전/다음은 비활성이다. 페이지는 URL 쿼리 `?page=N`으로 유지하고(1페이지는 생략) 카테고리 필터와 함께 쓴다. 카테고리를 바꾸면 1페이지로 돌아가며, 범위를 벗어난 값은 가장 가까운 유효 페이지로 맞춘다. 페이지가 1개뿐이면 표시하지 않는다.

### 4.6 상태·오류 메시지

- 카테고리 바 아래, 카드 위 한 줄. `role="status"`(성공/진행), 오류는 `role="alert"`.
- 신규 건수: `text-sm text-slate-600`
- 오류: `rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300` — 원인과 재시도 방법을 한 문장으로 안내.

## 5. 카테고리 관리 화면

- 경로 예: `/categories`. 헤더 공통, 본문은 `max-w-2xl` 단일 컬럼.
- 목록은 `divide-y divide-slate-200 rounded-xl border bg-white` 안에 행으로 표시. 행: 이름(`font-medium`) + 설명(`text-sm text-slate-500`) + 우측 [수정] [삭제] 텍스트 버튼.
- 삭제 버튼은 `text-red-600`, 삭제 전 확인 대화상자에서 "이 카테고리의 기사는 ‘미분류’로 바뀝니다"를 안내한다.
- 상단 우측에 주요 버튼 "카테고리 추가".

## 6. 접근성

- 색만으로 상태를 전달하지 않는다(선택 칩은 `aria-current`, 저장 완료는 "✓ 저장됨" 텍스트 병기).
- 칩 목록은 `<nav aria-label="카테고리">`, 카드 목록은 `<ul>`/`<li>` 또는 `<article>`로 마크업한다.
- 아이콘만 있는 버튼에는 `aria-label`을 단다.
- 본문 텍스트 대비는 WCAG AA(4.5:1) 이상. 위 토큰 조합을 벗어나지 않는다.
- 터치 대상은 최소 높이 36px 이상(`min-h-9`). 칩, 원문 링크, 버튼 모두 해당한다.
- 로딩 스켈레톤은 `aria-busy`, 오류는 `role="alert"`로 상태를 보조기기에 전달한다. 로딩 스피너 같은 장식 요소에는 `aria-hidden`을 단다.

## 7. 구현 메모

- 카테고리 필터는 서버 컴포넌트에서 `searchParams`(Next 16에서는 비동기)를 읽어 처리한다. 코드를 쓰기 전 `node_modules/next/dist/docs/`의 관련 가이드를 확인할 것.
- 카테고리 추가 폼, 뉴스 가져오기·Notion 버튼처럼 상태가 필요한 부분만 클라이언트 컴포넌트(`"use client"`)로 분리한다.
- 모바일(≈360px)에서 확인할 것: 칩 줄이 줄바꿈으로 자연스럽게 펼쳐지는지, 카드 상단 배지·하단 출처가 넘치지 않는지, 긴 영어 제목이 카드 밖으로 나오지 않는지.
- 유틸리티 클래스가 반복되면 컴포넌트(`Chip`, `NewsCard`, `Badge`, `Button`)로 추출하고, `@apply` 남용은 피한다.
