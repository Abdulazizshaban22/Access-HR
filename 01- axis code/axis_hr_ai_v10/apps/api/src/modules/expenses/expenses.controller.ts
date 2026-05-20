import { Body, Controller, Header, Post } from '@nestjs/common';
import { ExpensesService } from './expenses.service';
@Controller('expenses')
export class ExpensesController {
  constructor(private svc: ExpensesService) {}
  @Post('total') total(@Body() body:any){ return { total: this.svc.total(body.report) }; }
  @Post('export/csv') @Header('Content-Type','text/csv') exportCsv(@Body() body:any){ return this.svc.exportCSV(body.reports||[]); }
}
