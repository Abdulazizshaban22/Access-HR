import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';

@Module({
  controllers: [EmployeesController],
  providers: [PrismaService, EmployeesService]
})
export class EmployeesModule {}