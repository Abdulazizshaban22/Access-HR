
import { Body, Controller, Post, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ExpensesService } from './expenses.service';

@ApiTags('expenses')
@Controller('expenses')
export class ExpensesController {
  constructor(private svc: ExpensesService) {}

  @Post('total')
  total(@Body() body:any) {
    return { total: this.svc.total(body.report) };
  }

  @Post('export/csv')
  @Header('Content-Type','text/csv')
  exportCsv(@Body() body:any) {
    return this.svc.exportCSV(body.reports||[]);
  }
}
