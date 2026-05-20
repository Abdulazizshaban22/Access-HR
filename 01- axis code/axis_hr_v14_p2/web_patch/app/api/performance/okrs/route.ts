
import { NextRequest } from 'next/server';

type KR = { id: string; title: string; target?: number; current?: number; unit?: string; weight?: number; score?: number; };
type Objective = { id: string; employee_id: string; cycle: string; objective: string; owner: string; visibility: string; krs: KR[] };

const okrs: Objective[] = [];

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const employeeId = url.searchParams.get('employee_id') || '';
  return Response.json({ ok: true, okrs: okrs.filter(o => o.employee_id === employeeId) });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const obj: Objective = {
    id: crypto.randomUUID(),
    employee_id: body.employee_id,
    cycle: body.cycle || '2025-Q4',
    objective: body.objective,
    owner: body.owner,
    visibility: body.visibility || 'team',
    krs: (body.krs || []).map((k: any) => ({ id: crypto.randomUUID(), ...k }))
  };
  okrs.push(obj);
  return Response.json({ ok: true, objective: obj });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const obj = okrs.find(o => o.id === body.objective_id);
  if(!obj) return Response.json({ ok:false, error:'not_found' }, { status:404 });
  const kr = obj.krs.find(k => k.id === body.kr_id);
  if(!kr) return Response.json({ ok:false, error:'kr_not_found' }, { status:404 });
  kr.current = body.current ?? kr.current;
  // Google-style rough scoring: clamp between 0..1
  if(typeof kr.target === 'number' && typeof kr.current === 'number' && kr.target !== 0){
    const ratio = Math.max(0, Math.min(1, kr.current / kr.target));
    kr.score = Math.round(ratio * 1000) / 1000;
  }
  return Response.json({ ok:true, objective: obj });
}
