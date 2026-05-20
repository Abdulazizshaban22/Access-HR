import { Injectable } from '@nestjs/common';
import fetch from 'node-fetch';

type Provider = 'quickbooks'|'xero';

const endpoints = {
  quickbooks: {
    auth: process.env.QB_AUTH_URL || 'https://appcenter.intuit.com/connect/oauth2',
    token: process.env.QB_TOKEN_URL || 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer'
  },
  xero: {
    auth: process.env.XERO_AUTH_URL || 'https://login.xero.com/identity/connect/authorize',
    token: process.env.XERO_TOKEN_URL || 'https://identity.xero.com/connect/token'
  }
} as const;

function btoa(str:string){ return Buffer.from(str).toString('base64'); }

@Injectable()
export class OAuthService {
  startPKCE(provider: Provider, client_id: string, redirect_uri: string, scope: string, challenge: string){
    const url = new URL(endpoints[provider].auth);
    url.searchParams.set('client_id', client_id);
    url.searchParams.set('redirect_uri', redirect_uri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', scope);
    url.searchParams.set('code_challenge', challenge);
    url.searchParams.set('code_challenge_method', 'S256');
    // Xero recommends PKCE for mobile; Zoho requires offline params, QuickBooks typically works with PKCE as standard OAuth servers.
    return url.toString();
  }

  async exchangePKCE(provider: Provider, code: string, redirect_uri: string, client_id: string, code_verifier: string, client_secret?: string){
    const tokenUrl = endpoints[provider].token;
    const body = new URLSearchParams();
    body.set('grant_type','authorization_code');
    body.set('code', code);
    body.set('redirect_uri', redirect_uri);
    body.set('client_id', client_id);
    body.set('code_verifier', code_verifier);
    const headers:any = { 'Content-Type':'application/x-www-form-urlencoded' };
    // Some servers accept/require Basic auth even with PKCE for confidential clients (fallback path):
    if (client_secret) headers['Authorization'] = 'Basic ' + btoa(`${client_id}:${client_secret}`);
    const res = await fetch(tokenUrl, { method:'POST', headers, body: body.toString() });
    const js = await res.json();
    return js;
  }

  async refresh(provider: Provider, refresh_token: string, client_id: string, client_secret?: string){
    const tokenUrl = endpoints[provider].token;
    const body = new URLSearchParams();
    body.set('grant_type','refresh_token');
    body.set('refresh_token', refresh_token);
    body.set('client_id', client_id);
    const headers:any = { 'Content-Type':'application/x-www-form-urlencoded' };
    if (client_secret) headers['Authorization'] = 'Basic ' + btoa(`${client_id}:${client_secret}`);
    const res = await fetch(tokenUrl, { method:'POST', headers, body: body.toString() });
    return res.json();
  }
}
