
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('ai-sync')
@Controller('ai')
export class AiController {
  constructor(private ai: AiService) {}

  @Post('insights')
  async insights(@Body() body: any) {
    const res = await this.ai.pushAttendance(body.events || []);
    return res.data;
  }

  @Post('forecast')
  async forecast(@Body() body: any) {
    const res = await this.ai.forecastPayroll(body.values || [], body.steps || 3);
    return res.data;
  }
}
