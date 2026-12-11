import { Client } from "@notionhq/client";

// 모든 Notion 로직은 이 모듈에만 둔다(추후 MCP로 교체할 수 있도록).
// 대상 데이터베이스 속성: 제목(title), 요약(rich_text), 출처(url), 카테고리(select), 날짜(date)

export type NotionArticle = {
  title: string;
  summary: string;
  url: string;
  categoryName: string | null;
  publishedAt: Date | null;
};

export class NotionConfigError extends Error {}

// Notion rich_text 한 덩어리는 2000자까지만 허용된다.
const clip = (text: string) => (text.length > 2000 ? `${text.slice(0, 1999)}…` : text);

let client: Client | null = null;

function getConfig() {
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) {
    throw new NotionConfigError("NOTION_TOKEN / NOTION_DATABASE_ID가 설정되지 않았습니다.");
  }
  client ??= new Client({ auth: token });
  return { notion: client, databaseId };
}

// 기사를 Notion 데이터베이스에 페이지로 만들고 page id를 반환한다.
export async function createNewsPage(article: NotionArticle): Promise<string> {
  const { notion, databaseId } = getConfig();

  const page = await notion.pages.create({
    parent: { database_id: databaseId },
    properties: {
      제목: { title: [{ text: { content: clip(article.title) } }] },
      요약: { rich_text: [{ text: { content: clip(article.summary) } }] },
      출처: { url: article.url },
      카테고리: { select: { name: (article.categoryName ?? "미분류").replace(/,/g, " ") } },
      ...(article.publishedAt
        ? { 날짜: { date: { start: article.publishedAt.toISOString() } } }
        : {}),
    },
  });
  return page.id;
}

// 중복 생성된 페이지를 정리할 때 쓴다(휴지통으로 이동).
export async function archiveNewsPage(pageId: string): Promise<void> {
  const { notion } = getConfig();
  await notion.pages.update({ page_id: pageId, in_trash: true });
}
