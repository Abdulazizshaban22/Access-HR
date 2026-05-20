import { Controller, Get, Post } from '@nestjs/common';
import { PlannerService } from './planner.service';

@Controller('hr/planner')
export class PlannerController {
  constructor(private service: PlannerService) {}
  @Get('tasks') list() { return this.service.list(); }
  @Post('auto-assign') autoAssign() { return this.service.autoAssign(); }
}
