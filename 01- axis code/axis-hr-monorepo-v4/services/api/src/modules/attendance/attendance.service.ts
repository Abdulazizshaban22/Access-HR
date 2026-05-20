import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateAttendanceDto, UpdateAttendanceDto } from './dto';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  list() {
    return this.prisma.attendance.findMany({ orderBy: { createdAt: 'desc' } });
  }
  get(id: string) {
    return this.prisma.attendance.findUnique({ where: { id } });
  }
  create(data: CreateAttendanceDto) {
    return this.prisma.attendance.create({ data: (data as any) });
  }
  update(id: string, data: UpdateAttendanceDto) {
    return this.prisma.attendance.update({ where: { id }, data: (data as any) });
  }
  remove(id: string) {
    return this.prisma.attendance.delete({ where: { id } });
  }
}
