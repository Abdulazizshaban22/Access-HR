import { PlannerApplyModule } from './planner/planner.apply.module';
import { ScimModule } from './scim/scim.module';
import { AuthModule } from '../auth/auth.module';
import { PlannerModule } from './planner/planner.module';
import { MinutesModule } from './minutes/minutes.module';
import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { EmployeesModule } from './employees/employees.module';
import { AttendanceModule } from './attendance/attendance.module';
import { LeavesModule } from './leaves/leaves.module';
import { PermissionsModule } from './permissions/permissions.module';
import { DelegationsModule, PlannerModule, MinutesModule } from './delegations/delegations.module';

@Module({
  imports: [AuthModule, ScimModule, PlannerApplyModule, EmployeesModule, AttendanceModule, LeavesModule, PermissionsModule, DelegationsModule, PlannerModule, MinutesModule],
  providers: [PrismaService],
})
export class AppModule {}
