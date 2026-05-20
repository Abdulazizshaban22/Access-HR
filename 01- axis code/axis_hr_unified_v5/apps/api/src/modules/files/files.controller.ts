
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';
import { PrismaService } from '../prisma.service';
import { MinioService } from './minio.service';

@ApiTags('files')
@ApiBearerAuth()
@Controller('files')
export class FilesController {
  constructor(private prisma: PrismaService, private minio: MinioService) {}

  @Post('presign')
  @Roles({roles: ['admin','hr','manager','employee']})
  async presign(@Body() body: { employeeId: string, key: string, mode: 'put'|'get', contentType?: string, sizeBytes?: number }) {
    // enforce namespacing by employee
    const objectKey = `employee/${body.employeeId}/${body.key}`.replace(/\.+/g, '.');
    let url: string;
    if (body.mode === 'put') {
      url = await this.minio.presignPut(objectKey, body.contentType);
      await this.prisma.employeeFile.create({ data: { employeeId: body.employeeId, objectKey, contentType: body.contentType ?? null, sizeBytes: body.sizeBytes ?? null }});
      await this.prisma.fileAccessLog.create({ data: { employeeFileId: (await this.prisma.employeeFile.findFirst({ where: { objectKey }, orderBy: { createdAt: 'desc' }}))!.id, action: 'upload' } as any });
    } else {
      url = await this.minio.presignGet(objectKey);
      const rec = await this.prisma.employeeFile.findFirst({ where: { objectKey }});
      if (rec) await this.prisma.fileAccessLog.create({ data: { employeeFileId: rec.id, action: 'download' } });
    }
    return { url, objectKey };
  }
}
