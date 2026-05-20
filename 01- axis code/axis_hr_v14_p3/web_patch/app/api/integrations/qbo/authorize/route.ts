
import { NextRequest } from 'next/server'
import { makeVerifier, makeChallenge } from '@/lib/oauth_pkce'

const AUTH_URL = 'https://appcenter.intuit.com/connect/oauth2'
let memory:any = { verifier:null, state:null }

export async function GET(req: NextRequest) {
  const client_id = process.env.QBO_CLIENT_ID!
  const redirect_uri = process.env.QBO_REDIRECT_URI!
  const scopes = (process.env.QBO_SCOPES || 'com.intuit.quickbooks.accounting').split(' ').join(' ')
  const verifier = makeVerifier(); const challenge = makeChallenge(verifier)
  const state = crypto.randomUUID()
  memory.verifier = verifier; memory.state = state
  const u = new URL(AUTH_URL)
  u.searchParams.set('client_id', client_id)
  u.searchParams.set('redirect_uri', redirect_uri)
  u.searchParams.set('response_type', 'code')
  u.searchParams.set('scope', scopes)
  u.searchParams.set('state', state)
  u.searchParams.set('code_challenge', challenge)
  u.searchParams.set('code_challenge_method', 'S256')
  return Response.json({ url: u.toString() })
}
