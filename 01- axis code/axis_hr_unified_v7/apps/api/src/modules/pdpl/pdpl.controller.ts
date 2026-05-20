
import { Body, Controller, Get, Post } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('pdpl')
@ApiBearerAuth()
@Controller('pdpl')
export class PdplController {
  constructor(private prisma: PrismaService) {}

  @Post('dsr')
  async createDsr(@Body() dto: { subjectId: string, type: 'access'|'rectification'|'erasure'|'consent-withdrawal', details?: string }) {
    return this.prisma.dataRequest.create({ data: { ...dto, status: 'received' }});
  }

  @Get('audit')
  @Roles({roles: ['admin','auditor']})
  async audit() {
    return this.prisma.dataAccessLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  }
}
