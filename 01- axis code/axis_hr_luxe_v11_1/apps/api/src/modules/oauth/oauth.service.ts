import { Injectable } from '@nestjs/common';
import fetch from 'node-fetch';

type Provider = 'quickbooks'|'xero'|'zoho'|'sap';

const config = {
  quickbooks: {
    tokenUrl: process.env.QB_TOKEN_URL || 'https://oauth.platform.intuit.com/oauth2/v1/tokens/bearer',
  },
  xero: {
    tokenUrl: process.env.XERO_TOKEN_URL || 'https://identity.xero.com/connect/token',
  },
  zoho: {
    tokenUrl: process.env.ZOHO_TOKEN_URL || 'https://accounts.zoho.com/oauth/v2/token',
  },
  sap: {
    tokenUrl: process.env.SAP_TOKEN_URL || process.env.SAP_XSUAA_TOKEN_URL || '',
  }
} as const;

function btoa(str:string){ return Buffer.from(str).toString('base64'); }

@Injectable()
export class OAuthService {
  async exchangeCode(provider: Provider, params: { code:string, redirect_uri:string, client_id?:string, client_secret?:string }): Promise<any> {
    const tokenUrl = config[provider].tokenUrl;
    if (!tokenUrl) throw new Error('Provider token URL not set');
    const body = new URLSearchParams();
    body.set('grant_type','authorization_code');
    body.set('code', params.code);
    body.set('redirect_uri', params.redirect_uri);
    // Intuit & Xero support Basic auth; Zoho accepts form client creds as well
    const headers:any = { 'Content-Type':'application/x-www-form-urlencoded' };
    if (params.client_id && params.client_secret) headers['Authorization'] = 'Basic ' + btoa(`${params.client_id}:${params.client_secret}`);
    const res = await fetch(tokenUrl, { method:'POST', headers, body: body.toString() });
    const js = await res.json();
    return js;
  }

  async refresh(provider: Provider, refresh_token: string, client_id?:string, client_secret?:string): Promise<any> {
    const tokenUrl = config[provider].tokenUrl;
    if (!tokenUrl) throw new Error('Provider token URL not set');
    const body = new URLSearchParams();
    body.set('grant_type','refresh_token');
    body.set('refresh_token', refresh_token);
    const headers:any = { 'Content-Type':'application/x-www-form-urlencoded' };
    if (client_id && client_secret) headers['Authorization'] = 'Basic ' + btoa(`${client_id}:${client_secret}`);
    const res = await fetch(tokenUrl, { method:'POST', headers, body: body.toString() });
    const js = await res.json();
    return js;
  }
}
