
import { Injectable } from '@nestjs/common';
@Injectable()
export class GosiConnector {
  health(){ return {ok:true, provider:'GOSI', mode:'stub'}; }
}
