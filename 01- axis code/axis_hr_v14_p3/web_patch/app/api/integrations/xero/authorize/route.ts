
import { NextRequest } from 'next/server'
import { makeVerifier, makeChallenge } from '@/lib/oauth_pkce'

const AUTH_URL = 'https://login.xero.com/identity/connect/authorize'
const TOKEN_URL = 'https://identity.xero.com/connect/token'

let memory:any = { verifier:null, state:null }

export async function GET(req: NextRequest) {
  const client_id = process.env.XERO_CLIENT_ID!
  const redirect_uri = process.env.XERO_REDIRECT_URI!
  const scopes = (process.env.XERO_SCOPES || 'offline_access accounting.transactions.read').split(' ').join(' ')
  const verifier = makeVerifier(); const challenge = makeChallenge(verifier)
  const state = crypto.randomUUID()
  memory.verifier = verifier; memory.state = state
  const url = new URL(AUTH_URL)
  url.searchParams.set('response_type','code')
  url.searchParams.set('client_id',client_id)
  url.searchParams.set('redirect_uri',redirect_uri)
  url.searchParams.set('scope',scopes)
  url.searchParams.set('state',state)
  url.searchParams.set('code_challenge',challenge)
  url.searchParams.set('code_challenge_method','S256')
  return Response.json({ url: url.toString() })
}
