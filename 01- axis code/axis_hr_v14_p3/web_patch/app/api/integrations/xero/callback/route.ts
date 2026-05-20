
import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  if(!code) return new Response('missing code', { status:400 })
  // Exchange code for tokens (pseudo, adapt to your runtime)
  return Response.json({ ok:true, code, state })
}
