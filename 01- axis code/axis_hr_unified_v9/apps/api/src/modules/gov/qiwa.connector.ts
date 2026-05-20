
import { Injectable } from '@nestjs/common';
@Injectable()
export class QiwaConnector {
  // Placeholder: real integration requires org subscription and credentials via Qiwa
  health(){ return {ok:true, provider:'Qiwa', mode:'stub'}; }
}
