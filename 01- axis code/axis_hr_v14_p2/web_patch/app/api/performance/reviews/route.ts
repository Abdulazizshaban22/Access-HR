
import { NextRequest } from 'next/server';

type Review = { id: string; employee_id: string; cycle: string; rater_id: string; relation:'manager'|'peer'|'direct'|'self'; answers: any; submitted_at: string };
const reviews: Review[] = [];

export async function POST(req: NextRequest) {
  const body = await req.json();
  const r: Review = {
    id: crypto.randomUUID(),
    employee_id: body.employee_id,
    cycle: body.cycle || '2025-Q4',
    rater_id: body.rater_id,
    relation: body.relation || 'peer',
    answers: body.answers || {},
    submitted_at: new Date().toISOString()
  };
  reviews.push(r);
  return Response.json({ ok:true, review: r });
}

export async function GET() {
  return Response.json({ ok:true, reviews });
}
