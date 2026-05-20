import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { EmployeesModule } from './employees/employees.module';
import { AttendanceModule } from './attendance/attendance.module';
import { LeavesModule } from './leaves/leaves.module';
import { PermissionsModule } from './permissions/permissions.module';
import { DelegationsModule } from './delegations/delegations.module';

@Module({
  imports: [EmployeesModule, AttendanceModule, LeavesModule, PermissionsModule, DelegationsModule],
  providers: [PrismaService],
})
export class AppModule {}
