
import { Injectable } from '@nestjs/common';
@Injectable()
export class QuickBooksAdapter {
  // OAuth2 + REST Accounting API (Intuit)
  health(){ return {ok:true, provider:'QuickBooks', mode:'stub'}; }
}
