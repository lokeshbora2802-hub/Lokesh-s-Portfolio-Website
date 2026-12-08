import { env } from 'cloudflare:workers';
import { NextResponse } from 'next/server';
import { defaultPortfolioContent, type PortfolioContent } from '@/data/portfolio-content';
import { isOwnerRequest } from '@/lib/owner';

export const dynamic = 'force-dynamic';

const CONTENT_ID = 'main';

async function readContent(): Promise<PortfolioContent> {
  try {
    const row = await env.DB.prepare(
      'SELECT content_json FROM portfolio_content WHERE id = ? LIMIT 1',
    )
      .bind(CONTENT_ID)
      .first<{ content_json: string }>();

    return row?.content_json
      ? (JSON.parse(row.content_json) as PortfolioContent)
      : defaultPortfolioContent;
  } catch (error) {
    console.error('Unable to load portfolio content', error);
    return defaultPortfolioContent;
  }
}

function isPortfolioContent(value: unknown): value is PortfolioContent {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<PortfolioContent>;
  return Boolean(
    candidate.hero &&
      Array.isArray(candidate.projects) &&
      Array.isArray(candidate.skills) &&
      candidate.experience &&
      Array.isArray(candidate.education) &&
      candidate.contact,
  );
}

export async function GET() {
  const [content, isOwner] = await Promise.all([readContent(), isOwnerRequest()]);
  return NextResponse.json({ content, isOwner });
}

export async function PUT(request: Request) {
  if (!(await isOwnerRequest())) {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }

  const content = (await request.json()) as unknown;
  if (!isPortfolioContent(content)) {
    return NextResponse.json({ error: 'The portfolio content is incomplete.' }, { status: 400 });
  }

  try {
    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO portfolio_content (id, content_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         content_json = excluded.content_json,
         updated_at = excluded.updated_at`,
    )
      .bind(CONTENT_ID, JSON.stringify(content), now)
      .run();

    return NextResponse.json({ ok: true, updatedAt: now });
  } catch (error) {
    console.error('Unable to save portfolio content', error);
    return NextResponse.json(
      { error: 'Saving is temporarily unavailable. Your changes are still on this screen.' },
      { status: 503 },
    );
  }
}
