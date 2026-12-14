# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 수집하고, Claude가 한국어로 번역·요약·분류해 카드로 보여주는 개인용 웹앱입니다. 마음에 드는 기사는 버튼 한 번으로 Notion에 저장합니다.

## 주요 기능

- **로그인**: Clerk 로그인이 필요하며, 모든 데이터는 사용자별로 분리됩니다.
- **뉴스 가져오기**: 버튼을 누르면 최근 24시간의 기사를 수집합니다(1회 최대 50건). 이미 저장한 URL은 건너뛰고 Claude도 호출하지 않습니다.
- **번역·요약·분류**: Claude Haiku가 한국어 제목과 2~3문장 요약을 만들고, 사용자 카테고리 중 하나로 분류합니다.
- **카테고리**: 필터 칩(선택 상태는 URL에 유지)과 카테고리 추가를 지원합니다. 처음 사용할 때 모델/연구, 제품/서비스, 투자/비즈니스, 규제/윤리, 기타가 만들어집니다.
- **Notion 저장**: 기사를 Notion 데이터베이스에 페이지로 저장하며, 저장한 기사는 다시 생성하지 않습니다.

### 아직 지원하지 않는 것

- 카테고리 이름 변경·삭제
- 기존 기사 재분류

## 뉴스 소스

| 소스 | RSS |
| --- | --- |
| TechCrunch AI | <https://techcrunch.com/category/artificial-intelligence/feed/> |
| The Verge AI | <https://www.theverge.com/rss/ai-artificial-intelligence/index.xml> |

소스를 바꾸려면 `src/lib/rss.ts`의 `RSS_SOURCES`를 수정합니다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Clerk (인증)
- Neon Postgres + Drizzle ORM
- Claude API (`@anthropic-ai/sdk`)
- Notion API (`@notionhq/client`)
- `rss-parser`

## 시작하기

### 준비물

- Node.js 20.19 이상
- [Clerk](https://clerk.com), [Neon](https://neon.tech), [Anthropic](https://console.anthropic.com) 계정
- Notion 통합(integration)과 데이터베이스

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

프로젝트 루트에 `.env.local` 파일을 만듭니다.

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Neon Postgres 연결 문자열
DATABASE_URL=

# Claude API
ANTHROPIC_API_KEY=

# Notion
NOTION_TOKEN=
NOTION_DATABASE_ID=
```

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` 외의 값은 서버에서만 사용합니다. `.env.local`은 커밋하지 마세요.

### 3. 데이터베이스 마이그레이션

```bash
npx drizzle-kit migrate
```

스키마(`src/db/schema.ts`)를 수정했다면 `npx drizzle-kit generate`로 마이그레이션을 만든 뒤 다시 적용합니다.

### 4. Notion 데이터베이스 준비

Notion에 데이터베이스를 만들고 아래 속성을 **이름과 유형 그대로** 추가합니다.

| 속성 이름 | 유형 | 저장되는 값 |
| --- | --- | --- |
| 제목 | 제목(Title) | 한국어 제목 |
| 요약 | 텍스트(Text) | 한국어 요약 |
| 출처 | URL | 원문 링크 |
| 카테고리 | 선택(Select) | 카테고리 이름 |
| 날짜 | 날짜(Date) | 발행일 |

그런 다음 데이터베이스에 통합을 연결하고, 데이터베이스 ID를 `NOTION_DATABASE_ID`에 넣습니다.

### 5. 개발 서버 실행

```bash
npm run dev
```

<http://localhost:3000>에서 로그인한 뒤, 상단의 **대시보드**에서 **뉴스 가져오기**를 누릅니다.

## 명령어

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 |
| `npm start` | 프로덕션 서버 |
| `npm run lint` | ESLint |
| `npx next typegen` | `PageProps` 등 Next 전역 타입 생성 |
| `npx tsc --noEmit` | 타입 체크 |

테스트 러너는 설정되어 있지 않습니다.

## 프로젝트 구조

```text
src/
├─ app/
│  ├─ api/            # 카테고리, 뉴스 가져오기, Notion 저장 API
│  ├─ dashboard/      # 뉴스 카드 목록 화면
│  └─ page.tsx        # 첫 화면(로그인)
├─ components/        # UI 컴포넌트
├─ db/                # Drizzle 스키마와 연결
├─ lib/               # RSS, Claude, Notion, 카테고리 로직
└─ proxy.ts           # Clerk 인증 보호
drizzle/              # DB 마이그레이션
```

## API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `POST` | `/api/news/fetch` | 뉴스 수집·번역·요약·분류 |
| `POST` | `/api/news/[id]/notion` | Notion에 저장 |
| `GET`, `POST` | `/api/categories` | 카테고리 조회·추가 |

## 참고 사항

- 요약은 RSS가 제공하는 설명/본문 발췌만 사용하며, 기사 전문은 수집하지 않습니다.
- Claude 처리에 실패한 기사는 원문 제목·발췌문 그대로 '미분류'로 저장됩니다. 저장된 URL은 다음 수집 때 건너뛰므로 자동으로 다시 처리되지 않습니다.
- 수집은 버튼을 눌렀을 때만 실행됩니다(예약 수집 없음).

## 관련 문서

- [PRD.md](./PRD.md) — 기획 의도와 요구사항
- [ui.md](./ui.md) — UI 가이드
