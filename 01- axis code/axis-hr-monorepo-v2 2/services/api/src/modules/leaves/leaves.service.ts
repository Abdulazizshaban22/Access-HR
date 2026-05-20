import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateLeavesDto, UpdateLeavesDto } from './dto';

@Injectable()
export class LeavesService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.leaves.findMany({ orderBy: { createdAt: 'desc' } });
  }
  get(id: string) {
    return this.prisma.leaves.findUnique({ where: { id } });
  }
  create(data: CreateLeavesDto) {
    return this.prisma.leaves.create({ data: (data as any) });
  }
  update(id: string, data: UpdateLeavesDto) {
    return this.prisma.leaves.update({ where: { id }, data: (data as any) });
  }
  remove(id: string) {
    return this.prisma.leaves.delete({ where: { id } });
  }
}
