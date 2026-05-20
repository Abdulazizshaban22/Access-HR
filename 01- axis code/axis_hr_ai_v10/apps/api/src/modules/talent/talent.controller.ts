import { Body, Controller, Post } from '@nestjs/common';
import { TalentService } from './talent.service';
@Controller('talent')
export class TalentController {
  constructor(private svc: TalentService) {}
  @Post('rank') rank(@Body() body:any){ return this.svc.rank(body.candidates||[]); }
  @Post('avg360') avg(@Body() body:any){ return { avg: this.svc.avg360(body.reviews||[]) }; }
}
