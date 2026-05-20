import { NextRequest, NextResponse } from 'next/server';

const TARGET = process.env.MARKETPLACE_PRO_INTERNAL_URL || 'http://marketplace-pro:8004';

export async function POST(req: NextRequest){
  const body = await req.text();
  const url = req.nextUrl.pathname.endsWith('/bundle') ? '/bundle/quote' : '/quote';
  const r = await fetch(`${TARGET}${url}`, { method:'POST', body, headers:{'content-type': 'application/json'} });
  const text = await r.text();
  return new NextResponse(text, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}

export const dynamic = 'force-dynamic';
