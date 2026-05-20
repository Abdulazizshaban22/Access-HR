
import { Body, Controller, Get, Post } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('marketplace')
@ApiBearerAuth()
@Controller('marketplace')
export class MarketController {
  constructor(private prisma: PrismaService) {}

  @Get('services')
  async list() {
    return this.prisma.serviceOffering.findMany({ include: { vendor: true }});
  }

  @Post('subscribe')
  @Roles({roles: ['admin','hr','manager']})
  async subscribe(@Body() body: { serviceId: string, employeeId?: string, companyRef?: string }) {
    const sub = await this.prisma.subscription.create({ data: body });
    return { ok: true, id: sub.id };
  }
}
