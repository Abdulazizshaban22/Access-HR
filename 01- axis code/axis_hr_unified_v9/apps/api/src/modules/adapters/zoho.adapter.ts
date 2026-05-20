
import { Injectable } from '@nestjs/common';
@Injectable()
export class ZohoAdapter {
  health(){ return {ok:true, provider:'ZohoBooks', mode:'stub'}; }
}
