import { Module } from '@nestjs/common';
import { PayrollModule } from './payroll/payroll.module';
import { LeaveModule } from './leave/leave.module';
import { ExpensesModule } from './expenses/expenses.module';
import { GovModule } from './gov/gov.module';
import { AdaptersModule } from './adapters/adapters.module';
import { TalentModule } from './talent/talent.module';

@Module({
  imports:[PayrollModule, LeaveModule, ExpensesModule, GovModule, AdaptersModule, TalentModule],
})
export class AppModule {}
