
import * as AuthSession from 'expo-auth-session'
import * as SecureStore from 'expo-secure-store'
import * as WebBrowser from 'expo-web-browser'
WebBrowser.maybeCompleteAuthSession()

export type OIDCConfig = {
  clientId: string
  discovery: { authorizationEndpoint: string, tokenEndpoint: string, revocationEndpoint?: string, endSessionEndpoint?: string }
  scopes?: string[]
  redirectScheme?: string  // e.g., 'axishr'
}
const TOKEN_KEY = 'axis.token'
const REFRESH_KEY = 'axis.refresh'
const EXP_KEY = 'axis.exp'

export async function login(cfg: OIDCConfig){
  const redirectUri = AuthSession.makeRedirectUri({ scheme: cfg.redirectScheme || 'axishr' })
  const [request, res, promptAsync] = AuthSession.useAuthRequest(
    { clientId: cfg.clientId, redirectUri, usePKCE: true, codeChallengeMethod: 'S256', scopes: cfg.scopes || ['openid','profile','offline_access'] },
    cfg.discovery
  )
  return { request, res, promptAsync }
}

export async function exchangeCode(cfg: OIDCConfig, code: string){
  const redirectUri = AuthSession.makeRedirectUri({ scheme: cfg.redirectScheme || 'axishr' })
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code, redirect_uri: redirectUri, client_id: cfg.clientId, code_verifier: (AuthSession as any)._authRequest?.codeVerifier || ''
  }).toString()
  const r = await fetch(cfg.discovery.tokenEndpoint, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body })
  const tok = await r.json()
  if(!r.ok) throw new Error('token exchange failed ' + r.status + ' ' + JSON.stringify(tok))
  await SecureStore.setItemAsync(TOKEN_KEY, tok.access_token)
  if(tok.refresh_token) await SecureStore.setItemAsync(REFRESH_KEY, tok.refresh_token)
  if(tok.expires_in) await SecureStore.setItemAsync(EXP_KEY, String(Date.now() + tok.expires_in*1000))
  return tok
}

export async function getAccessToken(){
  const token = await SecureStore.getItemAsync(TOKEN_KEY)
  return token
}

export async function refresh(cfg: OIDCConfig){
  const rt = await SecureStore.getItemAsync(REFRESH_KEY)
  if(!rt) return null
  const body = new URLSearchParams({ grant_type: 'refresh_token', refresh_token: rt, client_id: cfg.clientId }).toString()
  const r = await fetch(cfg.discovery.tokenEndpoint, { method:'POST', headers:{'content-type':'application/x-www-form-urlencoded'}, body })
  const tok = await r.json()
  if(!r.ok) throw new Error('refresh failed '+r.status)
  await SecureStore.setItemAsync(TOKEN_KEY, tok.access_token)
  if(tok.refresh_token) await SecureStore.setItemAsync(REFRESH_KEY, tok.refresh_token)
  if(tok.expires_in) await SecureStore.setItemAsync(EXP_KEY, String(Date.now() + tok.expires_in*1000))
  return tok
}

export async function logout(cfg: OIDCConfig){
  await SecureStore.deleteItemAsync(TOKEN_KEY)
  await SecureStore.deleteItemAsync(REFRESH_KEY)
  await SecureStore.deleteItemAsync(EXP_KEY)
  // Optional: call endSessionEndpoint if your IdP supports RP-initiated logout.
}
