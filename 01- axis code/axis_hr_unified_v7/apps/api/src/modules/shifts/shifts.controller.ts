
import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';
import { ShiftsService } from './shifts.service';

@ApiTags('shifts')
@ApiBearerAuth()
@Controller('shifts')
export class ShiftsController {
  constructor(private svc: ShiftsService) {}

  @Post()
  @Roles({roles: ['admin','hr','manager']})
  create(@Body() body: { name: string, startTime: string, endTime: string, daysOfWeek: string[], timezone?: string }) {
    return this.svc.createShift(body);
  }

  @Post('assign')
  @Roles({roles: ['admin','hr','manager']})
  assign(@Body() body: { employeeId: string, shiftId: string, validFrom?: string, validTo?: string|null }) {
    return this.svc.assignShift({ ...body, validFrom: body.validFrom? new Date(body.validFrom): undefined, validTo: body.validTo? new Date(body.validTo): null });
  }

  @Get('absences')
  @Roles({roles: ['admin','hr','manager']})
  absences(@Query('from') from: string, @Query('to') to: string) {
    const f = from? new Date(from): new Date(Date.now()-29*86400000);
    const t = to? new Date(to): new Date();
    return this.svc.officialAbsences(f, t);
  }
}
