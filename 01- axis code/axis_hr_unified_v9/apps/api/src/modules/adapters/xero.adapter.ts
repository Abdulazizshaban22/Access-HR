
import { Injectable } from '@nestjs/common';
@Injectable()
export class XeroAdapter {
  health(){ return {ok:true, provider:'Xero', mode:'stub'}; }
}
