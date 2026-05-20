import { Controller, Get, Post, Patch, Delete, Param, Body, Query, HttpCode } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

// Minimal SCIM 2.0-like endpoints for Users (maps to Employee)
// NOTE: For production, align with RFC 7644 and add filtering, etags, and paging.
@Controller('scim/v2')
export class ScimController {
  constructor(private prisma: PrismaService) {}

  @Get('ServiceProviderConfig')
  spc() {
    return { authenticationSchemes: [{name:'oauthbearertoken'}], patch: {supported: true}, bulk:{supported:false}, filter:{supported:true} };
  }

  @Get('Users')
  async list(@Query('count') count = '50', @Query('startIndex') start = '1') {
    const take = Math.min(200, Number(count)||50);
    const skip = Math.max(0, (Number(start)||1) - 1);
    const items = await this.prisma.employee.findMany({ take, skip });
    return { Resources: items.map(e => ({ id: e.id, userName: e.email, name: { givenName: e.firstName, familyName: e.lastName }, active: e.status==='active' })), totalResults: items.length, itemsPerPage: take, startIndex: skip+1, schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"] };
  }

  @Post('Users')
  async create(@Body() b: any) {
    const e = await this.prisma.employee.create({ data: {
      personNo: b.externalId || `E-${Date.now()}`,
      firstName: b.name?.givenName || 'User',
      lastName: b.name?.familyName || 'SCIM',
      email: b.userName,
      hireDate: new Date(),
      status: b.active ? 'active' : 'inactive'
    }});
    return { id: e.id, userName: e.email, active: e.status==='active' };
  }

  @Patch('Users/:id')
  @HttpCode(204)
  async patch(@Param('id') id: string, @Body() b: any) {
    // Basic replace operation
    const ops = b.Operations || [];
    const data: any = {};
    for (const op of ops) {
      if ((op.path||'').toLowerCase().includes('active')) data.status = (op.value===true || op.value==='true') ? 'active':'inactive';
      if ((op.path||'').toLowerCase().includes('userName')) data.email = op.value;
    }
    if (Object.keys(data).length) await this.prisma.employee.update({ where: { id }, data });
  }

  @Delete('Users/:id')
  @HttpCode(204)
  async del(@Param('id') id: string) {
    await this.prisma.employee.delete({ where: { id } });
  }
}
