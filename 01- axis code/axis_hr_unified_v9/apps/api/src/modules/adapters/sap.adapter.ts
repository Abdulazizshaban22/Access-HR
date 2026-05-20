
import { Injectable } from '@nestjs/common';
@Injectable()
export class SapAdapter {
  health(){ return {ok:true, provider:'SAP OData', mode:'stub'}; }
}
