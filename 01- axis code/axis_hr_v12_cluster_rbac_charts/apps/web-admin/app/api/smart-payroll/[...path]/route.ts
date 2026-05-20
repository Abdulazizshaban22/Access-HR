import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';

const TARGET = process.env.AI_PAYROLL_INTERNAL_URL || process.env.NEXT_PUBLIC_AI_PAYROLL || 'http://localhost:8001';

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }){
  const gate = await requireRole(req, ['admin','finance_analyst']);
  if(!gate.ok) return NextResponse.json({ error: 'forbidden', roles: gate.roles }, { status: 403 });
  const url = `${TARGET}/${params.path.join('/')}${req.nextUrl.search}`;
  const r = await fetch(url, { method: 'GET' });
  const body = await r.text();
  return new NextResponse(body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}

export async function POST(req: NextRequest, { params }: { params: { path: string[] } }){
  const gate = await requireRole(req, ['admin','finance_analyst']);
  if(!gate.ok) return NextResponse.json({ error: 'forbidden', roles: gate.roles }, { status: 403 });
  const url = `${TARGET}/${params.path.join('/')}${req.nextUrl.search}`;
  const r = await fetch(url, { method: 'POST', headers: { 'content-type':'application/json' }, body: await req.text() });
  const body = await r.text();
  return new NextResponse(body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}
