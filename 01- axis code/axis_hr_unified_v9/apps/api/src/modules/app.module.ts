import { TalentModule } from './talent/talent.module';
import { AdaptersModule } from './adapters/adapters.module';
import { GovModule } from './gov/gov.module';
import { ExpensesModule } from './expenses/expenses.module';
import { LeaveModule } from './leave/leave.module';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ResourceGuard, RoleGuard } from 'nest-keycloak-connect';
import { KeycloakConnectModule } from 'nest-keycloak-connect';
import { PrismaService } from './prisma.service';
import { HrModule } from './hr/hr.module';
import { HolidaysModule } from './holidays/holidays.module';
import { AiModule } from './ai/ai.module';
import { ShiftsModule } from './shifts/shifts.module';
import { FilesModule } from './files/files.module';
import { WpsModule } from './wps/wps.module';
import { CopilotModule } from './copilot/copilot.module';
import { AttendanceModule } from './attendance/attendance.module';
import { InsightsModule } from './insights/insights.module';
import { FinCoreModule } from './fincore/fincore.module';
import { MarketModule } from './market/market.module';
import { CopilotModule } from './copilot/copilot.module';
import { PayrollModule } from './payroll/payroll.module';
import { PdplModule } from './pdpl/pdpl.module';

@Module({
  imports:[TalentModule,AdaptersModule,GovModule,ExpensesModule,LeaveModule], [
    ConfigModule.forRoot({ isGlobal: true }),
    KeycloakConnectModule.registerAsync({
      useFactory: () => ({
        authServerUrl: process.env.KEYCLOAK_ISSUER,
        realm: process.env.KEYCLOAK_REALM || 'AxisHR',
        clientId: process.env.KEYCLOAK_CLIENT_ID || 'axis-api',
        secret: process.env.KEYCLOAK_CLIENT_SECRET || '',
      }),
    }),
    HrModule,
      HolidaysModule,
      AiModule,
      ShiftsModule,
      FilesModule,
      WpsModule,
      AttendanceModule,
      InsightsModule,
      FinCoreModule,
      MarketModule,
      CopilotModule,
    PayrollModule,
    PdplModule
  ],
  providers: [
    PrismaService,
    { provide: APP_GUARD, useClass: ResourceGuard },
    { provide: APP_GUARD, useClass: RoleGuard },
  ],
})
export class AppModule {}
