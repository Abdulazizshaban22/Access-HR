import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';

const TARGET = process.env.MARKETPLACE_INTERNAL_URL || 'http://marketplace-api:8002';

export async function GET(req: NextRequest){
  const url = `${TARGET}/providers`;
  const r = await fetch(url);
  const body = await r.text();
  return new NextResponse(body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}

export async function POST(req: NextRequest){
  const gate = await requireRole(req, ['admin','hr_manager']);
  if(!gate.ok) return NextResponse.json({ error: 'forbidden', roles: gate.roles }, { status: 403 });
  const url = `${TARGET}/quote`;
  const r = await fetch(url, { method:'POST', headers: { 'content-type':'application/json', 'authorization': `Bearer ${(gate.token as any)?.accessToken || ''}` }, body: await req.text() });
  const body = await r.text();
  return new NextResponse(body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}
