import { Controller, Post, Body, Header, Res } from '@nestjs/common';
import { Response } from 'express';
import ExcelJS from 'exceljs';
import puppeteer from 'puppeteer';
import { payrollHtml, leaveHtml } from './templates';

@Controller('reports')
export class ReportsController {
  @Post('payroll/xlsx')
  @Header('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  async payrollXlsx(@Body() body:any, @Res() res: Response){
    const rows = body.rows||[];
    const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet('Payroll');
    ws.columns = [
      { header:'employee_id', key:'employee_id', width:18 },
      { header:'gross', key:'gross', width:12 },
      { header:'net', key:'net', width:12 },
    ];
    rows.forEach((r:any)=> ws.addRow({ employee_id:r.employeeId, gross:r.gross, net:r.net }));
    res.setHeader('Content-Disposition','attachment; filename="payroll.xlsx"');
    await wb.xlsx.write(res); res.end();
  }

  @Post('payroll/pdf')
  @Header('Content-Type','application/pdf')
  async payrollPdf(@Body() body:any, @Res() res: Response){
    const rows = body.rows||[];
    const html = payrollHtml(body.company||{name:'Axis HR'}, rows);
    const browser = await puppeteer.launch({ args:['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format:'A4', printBackground:true, displayHeaderFooter:true });
    await browser.close();
    res.setHeader('Content-Disposition','attachment; filename="payroll.pdf"');
    res.end(pdf);
  }

  @Post('leave/pdf')
  @Header('Content-Type','application/pdf')
  async leavePdf(@Body() body:any, @Res() res: Response){
    const rows = body.rows||[];
    const html = leaveHtml(body.company||{name:'Axis HR'}, rows);
    const browser = await puppeteer.launch({ args:['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({ format:'A4', printBackground:true, displayHeaderFooter:true });
    await browser.close();
    res.setHeader('Content-Disposition','attachment; filename="leave.pdf"');
    res.end(pdf);
  }
}
