import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const TARGET = process.env.COPILOT_INTERNAL_URL || 'http://ai-copilot:8003';

export async function POST(req: NextRequest){
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const roles = (token as any)?.realm_access?.roles || (token as any)?.roles || [];
  if(!roles.includes('admin') && !roles.includes('hr_manager') && !roles.includes('staff_self_service')){
    return NextResponse.json({ error: 'forbidden', roles }, { status: 403 });
  }
  const path = req.nextUrl.pathname.endsWith('/stt') ? '/speech/stt' : '/chat';
  const r = await fetch(`${TARGET}${path}`, { method:'POST', body: await req.body?.getReader().read().then(()=>req.body) || await req.text(), headers: { 'content-type': req.headers.get('content-type') || 'application/json' }});
  const body = await r.text();
  return new NextResponse(body, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' } });
}

export const dynamic = 'force-dynamic';
