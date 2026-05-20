import { Controller, Get, Post, Body } from '@nestjs/common';
import { MinutesService } from './minutes.service';

@Controller('hr/minutes')
export class MinutesController {
  constructor(private service: MinutesService) {}
  @Get() list() { return this.service.list(); }
  @Post('ingest')
  ingest(@Body() dto: any) {
    // dto: { title, meetingAt, participants, audioUrl }
    // TODO: Send to AI service for ASR+Summary, then store in DB.
    return { ok: true, received: dto };
  }
}
