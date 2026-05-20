import { Body, Controller, Post } from '@nestjs/common';
import { FinCoreService, EosbPayload } from './fincore.service';

@Controller('fincore')
export class FinCoreController {
  constructor(private svc: FinCoreService){}
  @Post('eosb') eosb(@Body() body:EosbPayload){ return this.svc.eosb(body); }
  @Post('bonus') bonus(@Body() body:{ base:number, rate:number }){ return this.svc.bonus(body); }
}
