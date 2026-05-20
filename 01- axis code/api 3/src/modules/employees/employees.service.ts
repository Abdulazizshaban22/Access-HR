import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateEmployeesDto, UpdateEmployeesDto } from './dto';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.employees.findMany({ orderBy: { createdAt: 'desc' } });
  }
  get(id: string) {
    return this.prisma.employees.findUnique({ where: { id } });
  }
  create(data: CreateEmployeesDto) {
    return this.prisma.employees.create({ data: (data as any) });
  }
  update(id: string, data: UpdateEmployeesDto) {
    return this.prisma.employees.update({ where: { id }, data: (data as any) });
  }
  remove(id: string) {
    return this.prisma.employees.delete({ where: { id } });
  }
}
