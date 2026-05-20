import { Controller, Get, Query } from '@nestjs/common';

// Generic redirect endpoints for providers
@Controller('oauth')
export class OAuthController {
  @Get('start')
  start(@Query('provider') provider: string){
    // Build authorization URL according to provider
    // (client id, redirect uri, scopes) fetched from env
    const map:any = {
      quickbooks: process.env.QB_AUTH_URL || 'https://appcenter.intuit.com/connect/oauth2',
      xero: process.env.XERO_AUTH_URL || 'https://login.xero.com/identity/connect/authorize',
      zoho: process.env.ZOHO_AUTH_URL || 'https://accounts.zoho.com/oauth/v2/auth',
      sap: process.env.SAP_AUTH_URL || 'https://example.sap.com/oauth/authorize'
    };
    return { url: map[provider] || null, provider };
  }

  @Get('callback')
  callback(@Query() all: any){
    // Exchange code for tokens (stub)
    return { ok:true, received: all };
  }
}
