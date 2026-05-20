import { Controller, Get, Query } from '@nestjs/common';
import { OAuthService } from './oauth.service';
import { genVerifier, toS256Challenge } from './pkce';

@Controller('oauth')
export class OAuthController {
  constructor(private svc: OAuthService){}

  // GET /oauth/pkce/start?provider=xero&client_id=...&redirect_uri=...&scope=...
  @Get('pkce/start')
  start(@Query('provider') provider: any, @Query('client_id') client_id: string,
        @Query('redirect_uri') redirect_uri: string, @Query('scope') scope: string){
    const verifier = genVerifier();
    const challenge = toS256Challenge(verifier);
    const url = this.svc.startPKCE(provider, client_id, redirect_uri, scope, challenge);
    return { url, code_challenge: challenge, code_verifier: verifier, method:'S256' };
  }

  // GET /oauth/pkce/exchange?provider=xero&code=...&redirect_uri=...&client_id=...&code_verifier=...
  @Get('pkce/exchange')
  async exchange(@Query('provider') provider:any, @Query('code') code:string, @Query('redirect_uri') redirect_uri:string,
                 @Query('client_id') client_id:string, @Query('code_verifier') code_verifier:string, @Query('client_secret') client_secret?:string){
    return this.svc.exchangePKCE(provider, code, redirect_uri, client_id, code_verifier, client_secret);
  }

  // GET /oauth/refresh?provider=xero&refresh_token=...&client_id=... [client_secret?]
  @Get('refresh')
  async refresh(@Query('provider') provider:any, @Query('refresh_token') rt:string,
                @Query('client_id') client_id:string, @Query('client_secret') client_secret?:string){
    return this.svc.refresh(provider, rt, client_id, client_secret);
  }
}
