import { env } from 'cloudflare:workers';
import { Buffer } from 'node:buffer';
import { NextResponse } from 'next/server';
import { isOwnerRequest } from '@/lib/owner';

export const dynamic = 'force-dynamic';

/**
 * Stores the owner's uploaded home page photo and résumé in the site database.
 * Files are split into chunks so each database row stays well under D1's
 * 2 MB row limit.
 */

type FileKind = 'photo' | 'resume';

const RULES: Record<FileKind, { types: string[]; maxBytes: number; fallback: string; downloadName: string }> = {
  photo: {
    types: ['image/jpeg', 'image/png', 'image/webp'],
    maxBytes: 6 * 1024 * 1024,
    fallback: '/images/portrait.jpg',
    downloadName: 'lokesh-bora-photo',
  },
  resume: {
    types: ['application/pdf'],
    maxBytes: 10 * 1024 * 1024,
    fallback: '/resume/lokesh-bora-resume.pdf',
    downloadName: 'Lokesh-Bora-Resume.pdf',
  },
};

const CHUNK_BYTES = 512 * 1024;

function kindFrom(request: Request): FileKind | null {
  const kind = new URL(request.url).searchParams.get('kind');
  return kind === 'photo' || kind === 'resume' ? kind : null;
}

async function ensureTables() {
  await env.DB.batch([
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS portfolio_files (
        id text PRIMARY KEY NOT NULL,
        mime_type text NOT NULL,
        file_name text NOT NULL,
        size integer NOT NULL,
        chunk_count integer NOT NULL,
        updated_at text NOT NULL
      )`,
    ),
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS portfolio_file_chunks (
        file_id text NOT NULL,
        idx integer NOT NULL,
        data_base64 text NOT NULL,
        PRIMARY KEY (file_id, idx)
      )`,
    ),
  ]);
}

export async function GET(request: Request) {
  const kind = kindFrom(request);
  if (!kind) return NextResponse.json({ error: 'Unknown file.' }, { status: 404 });
  const rule = RULES[kind];

  try {
    const meta = await env.DB.prepare(
      'SELECT mime_type, size, chunk_count, updated_at FROM portfolio_files WHERE id = ? LIMIT 1',
    )
      .bind(kind)
      .first<{ mime_type: string; size: number; chunk_count: number; updated_at: string }>();

    if (!meta) return NextResponse.redirect(new URL(rule.fallback, request.url), 302);

    const { results } = await env.DB.prepare(
      'SELECT data_base64 FROM portfolio_file_chunks WHERE file_id = ? ORDER BY idx ASC',
    )
      .bind(kind)
      .all<{ data_base64: string }>();

    if (results.length !== meta.chunk_count) {
      return NextResponse.redirect(new URL(rule.fallback, request.url), 302);
    }

    const bytes = Buffer.concat(results.map((row) => Buffer.from(row.data_base64, 'base64')));
    const versioned = new URL(request.url).searchParams.has('v');

    return new Response(bytes, {
      headers: {
        'content-type': meta.mime_type,
        'content-length': String(bytes.length),
        'content-disposition': `inline; filename="${rule.downloadName}"`,
        'cache-control': versioned ? 'public, max-age=31536000, immutable' : 'no-cache',
        'last-modified': new Date(meta.updated_at).toUTCString(),
      },
    });
  } catch {
    // Table not created yet, or the database is unavailable: serve the original file.
    return NextResponse.redirect(new URL(rule.fallback, request.url), 302);
  }
}

export async function PUT(request: Request) {
  if (!(await isOwnerRequest())) {
    return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
  }

  const kind = kindFrom(request);
  if (!kind) return NextResponse.json({ error: 'Unknown file.' }, { status: 400 });
  const rule = RULES[kind];

  const mimeType = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!rule.types.includes(mimeType)) {
    const allowed = kind === 'photo' ? 'a JPG, PNG or WebP image' : 'a PDF file';
    return NextResponse.json({ error: `Please upload ${allowed}.` }, { status: 415 });
  }

  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length === 0) return NextResponse.json({ error: 'The file is empty.' }, { status: 400 });
  if (bytes.length > rule.maxBytes) {
    const limit = Math.round(rule.maxBytes / (1024 * 1024));
    return NextResponse.json({ error: `The file is too large. The limit is ${limit} MB.` }, { status: 413 });
  }

  const fileName = decodeURIComponent(request.headers.get('x-file-name') ?? kind).slice(0, 200);
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += CHUNK_BYTES) {
    chunks.push(bytes.subarray(offset, offset + CHUNK_BYTES).toString('base64'));
  }

  try {
    await ensureTables();
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM portfolio_file_chunks WHERE file_id = ?').bind(kind),
      ...chunks.map((data, idx) =>
        env.DB.prepare('INSERT INTO portfolio_file_chunks (file_id, idx, data_base64) VALUES (?, ?, ?)').bind(kind, idx, data),
      ),
      env.DB.prepare(
        `INSERT INTO portfolio_files (id, mime_type, file_name, size, chunk_count, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           mime_type = excluded.mime_type,
           file_name = excluded.file_name,
           size = excluded.size,
           chunk_count = excluded.chunk_count,
           updated_at = excluded.updated_at`,
      ).bind(kind, mimeType, fileName, bytes.length, chunks.length, now),
    ]);

    const version = Date.parse(now).toString(36);
    return NextResponse.json({ ok: true, url: `/api/portfolio/file?kind=${kind}&v=${version}`, updatedAt: now });
  } catch (error) {
    console.error('Unable to store portfolio file', error);
    return NextResponse.json({ error: 'Upload is temporarily unavailable. Please try again.' }, { status: 503 });
  }
}
