# PRD: AI 뉴스 수집기 (ai-news-collector-ver2)

## 1. 개요
해외 AI 뉴스를 RSS로 수집하고, Claude API가 한국어로 번역·요약·카테고리 분류하여 카드 형태로 보여주는 웹앱. 마음에 드는 뉴스는 버튼 한 번으로 Notion에 저장한다.

## 2. 목표
- 영어 AI 뉴스를 한국어 요약 카드로 빠르게 훑어볼 수 있게 한다.
- 뉴스가 자동으로 분류되어 관심 주제만 골라 볼 수 있게 한다.
- 중요한 뉴스는 Notion에 간편하게 아카이빙한다.

## 3. 대상 사용자
AI 동향을 꾸준히 확인하지만 영문 기사를 일일이 읽을 시간이 부족한 한국어 사용자(개인용, Clerk 로그인 사용자별 데이터 분리).

## 4. 뉴스 소스 (RSS)
| 소스 | URL |
|---|---|
| TechCrunch AI | https://techcrunch.com/category/artificial-intelligence/feed/ |
| The Verge AI | https://www.theverge.com/rss/ai-artificial-intelligence/index.xml |

## 5. 기술 스택
| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js (App Router) |
| 로그인 | Clerk |
| 데이터베이스 | Neon (Postgres) + Drizzle ORM |
| 번역·요약·분류 | Claude API |
| Notion 저장 | Notion 공식 API (`@notionhq/client`) |

> 결정 사항: 원래 Notion MCP 서버를 쓰려 했으나, 웹앱 서버에서 사용하려면 사용자별 OAuth 연동이 필요해 복잡하므로 Notion 공식 API로 대체한다. Notion 저장 로직은 단일 모듈로 격리해 추후 MCP로 교체할 수 있게 한다.

## 6. 사용자 흐름
1. 앱 실행 → 미로그인 시 로그인 화면(Clerk).
2. 로그인 후 메인 화면에서 저장된 뉴스 카드 확인.
3. '뉴스 가져오기' 클릭 → RSS 수집 → Claude 번역·요약·분류 → 카드 갱신.
4. 상단 카테고리 필터로 원하는 카테고리만 보기.
5. 카테고리 관리 화면에서 카테고리 추가/수정/삭제.
6. 카드의 'Notion 저장' 클릭 → Notion 데이터베이스에 페이지 생성.

## 7. 기능 요구사항

### 7.1 인증
- 모든 페이지와 API는 로그인 필수(Clerk 미들웨어).
- 모든 데이터는 Clerk `userId` 기준으로 분리·조회한다.

### 7.2 뉴스 가져오기
- '뉴스 가져오기' 버튼 클릭 시에만 수집한다(자동 스케줄링은 범위 밖).
- 두 RSS 피드를 파싱하고 원문 URL 기준으로 중복을 제거한다.
- 이미 저장된 기사는 Claude 호출을 생략한다(비용 절감).
- 신규 기사에 대해 Claude가 다음을 구조화 JSON으로 반환한다.
  - 한국어 제목 번역
  - 한국어 요약(2~3문장)
  - 사용자의 카테고리 목록 중 하나로 분류(해당 없으면 '미분류')
- 진행 상태(로딩)와 결과(신규 N건)를 표시하고, 실패 시 오류 메시지를 보여준다.
- 기사 본문은 RSS의 description/content를 사용한다(전문 스크래핑은 하지 않음).

### 7.3 뉴스 카드
- 표시 항목: 한국어 제목, 한국어 요약, 출처, 발행일, 카테고리 배지, 원문 링크, 'Notion 저장' 버튼.
- 최신 발행일순 정렬.
- Notion 저장 완료 상태를 카드에 표시한다.

### 7.4 카테고리 필터
- 상단에 '전체' + 카테고리 칩/탭 제공, 선택한 카테고리의 기사만 표시.
- 선택 상태는 URL 쿼리로 유지한다.

### 7.5 카테고리 관리
- 추가, 이름 변경, 삭제를 언제든 할 수 있다.
- 신규 사용자는 최초 접근 시 기본 카테고리를 복사받는다. 예: 모델/연구, 제품/서비스, 투자/비즈니스, 규제/윤리, 기타.
- 카테고리별 설명(분류 힌트)을 두어 Claude 분류 정확도를 높인다.
- 삭제 시 해당 기사는 '미분류'로 이동한다.
- (선택) 카테고리 변경 후 기존 기사 재분류 기능.

### 7.6 Notion 저장
- 카드의 'Notion 저장' 클릭 시 지정한 Notion 데이터베이스에 페이지를 생성한다.
- 저장 속성: 제목, 요약, 카테고리, 출처, 원문 URL, 발행일.
- 성공 시 `notion_page_id`를 저장해 중복 저장을 방지한다.
- 실패 시 오류를 알리고 재시도할 수 있다.

## 8. 데이터 모델 (Drizzle / Neon)
**categories**
- id, user_id, name, description, created_at
- 유니크: (user_id, name)

**articles**
- id, user_id, source, url, author (nullable), title_original, title_ko, summary_ko, published_at
- category_id (nullable, 카테고리 삭제 시 set null)
- notion_page_id (nullable), created_at
- 유니크: (user_id, url)

## 9. API (초안)
- `POST /api/news/fetch` — 수집·번역·요약·분류
- `GET /api/news?category=` — 기사 목록
- `POST /api/news/[id]/notion` — Notion 저장
- `GET/POST /api/categories`, `PATCH/DELETE /api/categories/[id]` — 카테고리 관리

## 10. 환경변수
`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL`, `ANTHROPIC_API_KEY`, `NOTION_TOKEN`, `NOTION_DATABASE_ID`

## 11. 비기능 요구사항
- **비용**: 신규 기사만 Claude 호출, 1회 처리 기사 수 상한 설정, 비용 효율적인 모델 사용.
- **성능**: 서버리스 타임아웃을 고려해 병렬/배치 처리 및 처리량 제한.
- **보안**: API 키는 서버에서만 사용, 모든 쿼리를 userId로 스코프 제한.
- **UX**: 한국어 UI, 반응형 카드 레이아웃, 로딩/오류 상태 표시.

## 12. 범위 밖 (이번 버전)
- 자동/예약 수집, 푸시 알림
- 기사 전문 스크래핑
- RSS 소스 추가·관리 UI
- 다중 사용자 간 공유, 검색, 북마크
- Notion MCP 서버 연동

## 13. 검증 기준
- 미로그인 접근 시 로그인 화면으로 이동한다.
- '뉴스 가져오기' 후 두 소스의 기사가 한국어 카드로 표시되고, 재클릭해도 중복되지 않는다.
- 각 기사에 카테고리가 자동 부여되고 필터가 올바르게 동작한다.
- 카테고리 추가/수정/삭제가 즉시 반영된다.
- 'Notion 저장' 시 Notion DB에 페이지가 생성되고, 재클릭해도 중복 생성되지 않는다.

## 14. 향후 확장 아이디어
- 정기 자동 수집(Cron), 소스 추가, Notion MCP 연동, 기사 검색/북마크, 주간 요약 리포트
