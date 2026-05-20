import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class MinutesService {
  constructor(private prisma: PrismaService) {}
  list() { return this.prisma.meetingMinute.findMany({ orderBy: { meetingAt: 'desc' } }); }
}
