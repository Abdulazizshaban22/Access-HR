import { Controller, Get, Post, Body } from '@nestjs/common';
import { minutesQueue } from '../../queues/minutes.worker';
import { MinutesService } from './minutes.service';

@Controller('hr/minutes')
export class MinutesController {
  constructor(private service: MinutesService) {}
  @Get() list() { return this.service.list(); }
  @Post('ingest')
  ingest(@Body() dto: any) {
    // dto: { title, meetingAt, participants, audioUrl }
    // TODO: Send to AI service for ASR+Summary, then store in DB.
    minutesQueue.add('ingest', dto); return { ok: true, queued: true };
  }
}
