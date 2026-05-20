
import { NextRequest } from 'next/server';

// Fake in-memory store (replace with DB/ORM)
const store: any = { tasks: [] };

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const employeeId = url.searchParams.get('employee_id') || '';
  const tasks = store.tasks.filter((t: any) => t.employee_id === employeeId);
  return Response.json({ ok: true, tasks });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const task = {
    id: crypto.randomUUID(),
    employee_id: body.employee_id,
    title: body.title,
    due_date: body.due_date || null,
    owner_role: body.owner_role || 'HR',
    status: 'pending',
    checklist: body.checklist || [],
    created_at: new Date().toISOString()
  };
  store.tasks.push(task);
  return Response.json({ ok: true, task });
}
