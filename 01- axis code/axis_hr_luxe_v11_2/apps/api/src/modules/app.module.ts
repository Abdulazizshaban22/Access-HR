import { Module } from '@nestjs/common';
import { OAuthModule } from '../oauth/oauth.module';
import { ReportsModule } from '../reports/reports.module';
import { AttendanceModule } from '../attendance/attendance.module';
@Module({ imports:[OAuthModule, ReportsModule, AttendanceModule] })
export class AppModule {}
