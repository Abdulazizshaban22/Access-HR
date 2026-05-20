
import { NextRequest } from 'next/server'

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  if(!code) return new Response('missing code', { status:400 })
  return Response.json({ ok:true, code })
}
