
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';
import { renderWpsFile, BankTemplate } from './templates';
import { renderFromTemplateConfig } from './template_framework';

type WpsEmployee = {
  name: string;
  ibanOrPrn: string;
  bankCode?: string;
  basic: number;
  housing: number;
  otherEarnings: number;
  deductions: number;
  molId?: string;
  description?: string;
};

@ApiTags('wps')
@ApiBearerAuth()
@Controller('wps')
export class WpsController {
  @Post('generate')
  @Roles({roles: ['admin','hr','manager']})
  generate(@Body() body: {
    destId: string;
    estbId: string;
    bankAccount: string;
    valueDate: string;
    fileRef: string;
    molEstbId: string;
    currency?: string;
    debitDate?: string;
    employees: WpsEmployee[];
    template?: BankTemplate;
    configText?: string; // YAML string for custom banks
  }) {
    if (body.configText) {
      const result = renderFromTemplateConfig(body.configText, body, body.employees);
      return result;
    }
    const tpl = body.template || 'generic_wps_tab';
    return renderWpsFile({
      destId: body.destId, estbId: body.estbId, bankAccount: body.bankAccount,
      valueDate: body.valueDate, fileRef: body.fileRef, molEstbId: body.molEstbId,
      currency: body.currency, debitDate: body.debitDate
    }, body.employees, tpl);
  }
}
