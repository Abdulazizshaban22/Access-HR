
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const role = req.cookies.get('next-auth.session-token') ? 'viewer' : null
  // Simple guard example; replace with real session check using next-auth
  if (req.nextUrl.pathname.startsWith('/admin') && !role) {
    return NextResponse.redirect(new URL('/ar', req.url))
  }
  return NextResponse.next()
}
