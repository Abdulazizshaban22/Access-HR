import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreatePermissionsDto, UpdatePermissionsDto } from './dto';

@Injectable()
export class PermissionsService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.permissions.findMany({ orderBy: { createdAt: 'desc' } });
  }
  get(id: string) {
    return this.prisma.permissions.findUnique({ where: { id } });
  }
  create(data: CreatePermissionsDto) {
    return this.prisma.permissions.create({ data: (data as any) });
  }
  update(id: string, data: UpdatePermissionsDto) {
    return this.prisma.permissions.update({ where: { id }, data: (data as any) });
  }
  remove(id: string) {
    return this.prisma.permissions.delete({ where: { id } });
  }
}
