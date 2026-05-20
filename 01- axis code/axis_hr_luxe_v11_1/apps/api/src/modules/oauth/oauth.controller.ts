import { Controller, Get, Query } from '@nestjs/common';
import { OAuthService } from './oauth.service';

@Controller('oauth')
export class OAuthController {
  constructor(private svc: OAuthService){}

  @Get('start')
  start(@Query('provider') provider: string, @Query('client_id') clientId: string, @Query('redirect_uri') redirect_uri: string, @Query('scope') scope?: string){
    const map:any = {
      quickbooks: process.env.QB_AUTH_URL || 'https://appcenter.intuit.com/connect/oauth2',
      xero: process.env.XERO_AUTH_URL || 'https://login.xero.com/identity/connect/authorize',
      zoho: process.env.ZOHO_AUTH_URL || 'https://accounts.zoho.com/oauth/v2/auth',
      sap: process.env.SAP_AUTH_URL || 'https://example.sap.com/oauth/authorize'
    };
    const auth = new URL(map[provider]);
    auth.searchParams.set('client_id', clientId);
    auth.searchParams.set('redirect_uri', redirect_uri);
    auth.searchParams.set('response_type', 'code');
    if (scope) auth.searchParams.set('scope', scope);
    // Zoho: access_type=offline & prompt=consent to ensure refresh token
    if (provider==='zoho'){ auth.searchParams.set('access_type','offline'); auth.searchParams.set('prompt','consent'); }
    return { url: auth.toString(), provider };
  }

  @Get('callback')
  async callback(@Query() q:any){
    return { ok:true, received:q };
  }

  @Get('exchange')
  async exchange(@Query('provider') provider:string, @Query('code') code:string, @Query('redirect_uri') redirect_uri:string,
                 @Query('client_id') client_id?:string, @Query('client_secret') client_secret?:string){
    return this.svc.exchangeCode(provider as any, { code, redirect_uri, client_id, client_secret });
  }

  @Get('refresh')
  async refresh(@Query('provider') provider:string, @Query('refresh_token') rt:string,
                @Query('client_id') client_id?:string, @Query('client_secret') client_secret?:string){
    return this.svc.refresh(provider as any, rt, client_id, client_secret);
  }
}
