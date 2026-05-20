
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ResourceGuard, RoleGuard } from 'nest-keycloak-connect';
import { KeycloakConnectModule } from 'nest-keycloak-connect';
import { PrismaService } from './prisma.service';
import { HrModule } from './hr/hr.module';
import { AttendanceModule } from './attendance/attendance.module';
import { InsightsModule } from './insights/insights.module';
import { FinCoreModule } from './fincore/fincore.module';
import { MarketModule } from './market/market.module';
import { CopilotModule } from './copilot/copilot.module';
import { PayrollModule } from './payroll/payroll.module';
import { PdplModule } from './pdpl/pdpl.module';

@Module({
  imports: [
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
