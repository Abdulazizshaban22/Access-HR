import { ReportsModule } from './reports/reports.module';
import { OAuthModule } from './oauth/oauth.module';
import { Module } from '@nestjs/common';
@Module({ imports:[OAuthModule, ReportsModule, ] }) export class AppModule{}