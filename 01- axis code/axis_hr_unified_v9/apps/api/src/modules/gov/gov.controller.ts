
import { Controller, Get, Post, Body, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WpsService } from './wps.service';
import { QiwaConnector } from './qiwa.connector';
import { GosiConnector } from './gosi.connector';
import { MuqeemConnector } from './muqeem.connector';

@ApiTags('gov')
@Controller('gov')
export class GovController {
  constructor(private wps:WpsService, private qiwa:QiwaConnector, private gosi:GosiConnector, private muqeem:MuqeemConnector){}

  @Get('qiwa/health') qiwaHealth(){ return this.qiwa.health(); }
  @Get('gosi/health') gosiHealth(){ return this.gosi.health(); }
  @Get('muqeem/health') muqeemHealth(){ return this.muqeem.health(); }

  @Post('wps/export')
  @Header('Content-Type','text/csv')
  wpsExport(@Body() body:{rows:any[]}) { return this.wps.generate(body.rows||[]); }
}
