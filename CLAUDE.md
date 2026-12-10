# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 현재 상태

`create-next-app` 스캐폴드와 의존성만 설치된 상태이며, 앱 코드는 아직 없다. 범위·데이터 모델·API 라우트·환경변수는 `PRD.md`가 기준이므로 구현 전에 반드시 읽을 것.

## 명령어

- `npm run dev` — 개발 서버 (Turbopack)
- `npm run build` / `npm start` — 프로덕션 빌드 / 실행
- `npm run lint` — ESLint (flat config, `eslint.config.mjs`)
- `npx tsc --noEmit` — 타입 체크. `LayoutProps`/`PageProps`는 Next가 생성하는 전역 타입이므로, 없다는 오류가 나면 먼저 `npx next typegen`을 실행할 것.
- 테스트 러너는 설정되어 있지 않다.

## Next.js 버전 주의

Next 16 / React 19 / Tailwind 4: 이전 버전과 API가 다르다. `AGENTS.md`는 Next.js 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 관련 가이드를 읽고, deprecation 안내를 따르라고 요구한다(예: middleware/proxy 규칙, 비동기 request API).

## 제품 개요 (PRD.md 기준)

개인용 한국어 웹앱. 해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·분류해 카드로 보여주며, 선택한 기사를 Notion에 저장한다. 데이터는 Clerk 사용자별로 분리된다.

- **고정 RSS 소스 (소스 관리 UI 없음):** TechCrunch AI `https://techcrunch.com/category/artificial-intelligence/feed/`, The Verge AI `https://www.theverge.com/rss/ai-artificial-intelligence/index.xml`
- **이번 버전 범위 밖:** 자동/예약 수집, 푸시 알림, 기사 전문 스크래핑, 소스 추가·관리 UI, 공유/검색/북마크, Notion MCP

## 계획된 아키텍처

- **스택:** Next.js App Router, Clerk, Neon Postgres + Drizzle(`@neondatabase/serverless` + `drizzle-orm`, 마이그레이션은 `drizzle-kit`), Claude API(`@anthropic-ai/sdk`), `rss-parser`. `@notionhq/client`는 아직 설치되지 않았으므로 Notion 저장 구현 시 추가할 것.
- **인증/데이터 분리:** Clerk 미들웨어가 모든 페이지와 API를 보호한다(미로그인 → 로그인 화면). 모든 DB 쿼리는 Clerk `userId`로 스코프를 제한해야 한다.
- **데이터 모델:**
  - `categories`: id, user_id, name, description(Claude 분류 힌트), created_at. 유니크 `(user_id, name)`.
  - `articles`: id, user_id, source, url, author(nullable), title_original, title_ko, summary_ko, published_at, category_id, notion_page_id, created_at. 유니크 `(user_id, url)`. `category_id`는 nullable이며 `ON DELETE SET NULL`. null은 '미분류'로 표시하며, 카테고리 삭제 시 기사 처리도 이 방식이다. `notion_page_id`는 nullable.
- **기본 카테고리:** 사용자의 최초 접근 시 기본 카테고리를 해당 사용자 행으로 복사한다(예: 모델/연구, 제품/서비스, 투자/비즈니스, 규제/윤리, 기타). 이후 사용자가 자유롭게 추가·수정·삭제한다. (선택) 카테고리 변경 후 기존 기사 재분류.
- **API 라우트:**
  - `POST /api/news/fetch` — 수집·번역·요약·분류
  - `GET /api/news?category=` — 기사 목록(최신 `published_at` 순)
  - `POST /api/news/[id]/notion` — Notion 저장
  - `GET/POST /api/categories`, `PATCH/DELETE /api/categories/[id]`
- **수집 파이프라인(버튼 클릭 시에만):** 두 피드 파싱 → URL 기준 중복 제거 → 이미 저장된 URL은 건너뜀(Claude 호출 없음) → Claude가 구조화 JSON 반환(한국어 제목, 2~3문장 한국어 요약, 사용자 카테고리 중 하나 또는 '미분류') → 저장. 기사 본문은 RSS description/content만 사용. 1회 처리 기사 수 상한을 두고, 서버리스 타임아웃을 고려해 배치/병렬 처리하며, 비용 효율적인 모델을 쓴다. UI는 로딩, "신규 N건", 오류 메시지를 표시한다.
- **Notion:** 모든 Notion 로직은 단일 모듈에 격리한다(추후 MCP로 교체 가능하도록. MCP는 사용자별 OAuth가 필요해 공식 API를 택함). `NOTION_DATABASE_ID`의 데이터베이스에 제목·요약·카테고리·출처·URL·발행일 속성으로 페이지를 만들고, `notion_page_id`를 저장해 중복 저장을 막는다. 실패 시 오류를 알리고 재시도할 수 있어야 하며, 카드에 저장 완료 상태를 표시한다.
- **UI:** 한국어, 반응형 카드(제목, 요약, 출처, 발행일, 카테고리 배지, 원문 링크, Notion 버튼). 카테고리 필터는 '전체' + 칩이며 선택 상태는 URL 쿼리로 유지. 카테고리 관리는 별도 화면.
- **환경변수(Clerk 공개 키 외에는 서버에서만 사용):** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL`, `ANTHROPIC_API_KEY`, `NOTION_TOKEN`, `NOTION_DATABASE_ID`

## 검증 기준

미로그인 접근 시 로그인 화면으로 이동. 뉴스 가져오기 후 두 소스의 한국어 카드가 표시되고 재클릭해도 중복 없음. 모든 기사에 카테고리가 부여되고 필터가 동작. 카테고리 추가/수정/삭제가 즉시 반영. Notion 저장 시 페이지가 한 번만 생성되고 재클릭해도 중복 생성 없음.

## UI 가이드

화면·컴포넌트를 구현하거나 수정할 때는 `ui.md`를 먼저 읽고 따를 것. 디자인 토큰(색·타이포·간격), 레이아웃, 카테고리 바·뉴스 카드 등 컴포넌트 규격과 접근성 기준이 정의되어 있다.

## Core Rule
- 항상 PRD.md의 기획 의도와 기술 스택을 최우선으로 따를 것.