
import { Module } from '@nestjs/common';
import { WpsService } from './wps.service';
import { QiwaConnector } from './qiwa.connector';
import { GosiConnector } from './gosi.connector';
import { MuqeemConnector } from './muqeem.connector';
import { GovController } from './gov.controller';

@Module({
  providers:[WpsService,QiwaConnector,GosiConnector,MuqeemConnector],
  controllers:[GovController],
  exports:[WpsService,QiwaConnector,GosiConnector,MuqeemConnector]
})
export class GovModule {}
