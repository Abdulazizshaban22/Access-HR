import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateDelegationsDto, UpdateDelegationsDto } from './dto';

@Injectable()
export class DelegationsService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.delegations.findMany({ orderBy: { createdAt: 'desc' } });
  }
  get(id: string) {
    return this.prisma.delegations.findUnique({ where: { id } });
  }
  create(data: CreateDelegationsDto) {
    return this.prisma.delegations.create({ data: (data as any) });
  }
  update(id: string, data: UpdateDelegationsDto) {
    return this.prisma.delegations.update({ where: { id }, data: (data as any) });
  }
  remove(id: string) {
    return this.prisma.delegations.delete({ where: { id } });
  }
}
