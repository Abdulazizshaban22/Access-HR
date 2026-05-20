
import { Body, Controller, Get, Post } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('attendance')
@ApiBearerAuth()
@Controller('attendance')
export class AttendanceController {
  constructor(private svc: AttendanceService) {}

  @Post('clock-in')
  @Roles({roles: ['employee','hr','manager']})
  async clockIn(@Body() body: { employeeId: string, timestamp?: string, lat?: number, lng?: number }) {
    const ts = body.timestamp ? new Date(body.timestamp) : new Date();
    return this.svc.evaluateClockIn(body.employeeId, ts, body.lat, body.lng);
  }

  @Get('policies')
  @Roles({roles: ['admin','hr','manager']})
  async policies() {
    return this.svc.policies();
  }
}
