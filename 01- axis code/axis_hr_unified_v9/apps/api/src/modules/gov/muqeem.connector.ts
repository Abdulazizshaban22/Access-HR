
import { Injectable } from '@nestjs/common';
@Injectable()
export class MuqeemConnector {
  health(){ return {ok:true, provider:'Muqeem', mode:'stub'}; }
}
