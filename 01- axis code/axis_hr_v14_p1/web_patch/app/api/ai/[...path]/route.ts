import type { NextRequest } from 'next/server';

const AI_HOST = process.env.AI_CORE_URL || 'http://localhost:8009';

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }) {
  const url = `${AI_HOST}/` + (params.path?.join('/') || '');
  const body = await req.text();
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type':'application/json' }, body });
  return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json' } });
}

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  const url = `${AI_HOST}/` + (params.path?.join('/') || '');
  const r = await fetch(url);
  return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/json' } });
}
