
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AiService {
  constructor(private http: HttpService) {}

  base() { return process.env.AI_BASE || 'http://ai:8000'; }

  async pushAttendance(events: any[]) {
    const url = this.base() + '/insights/compute';
    return await firstValueFrom(this.http.post(url, events));
  }

  async forecastPayroll(values: number[], steps = 3) {
    const url = this.base() + '/forecast/payroll';
    return await firstValueFrom(this.http.post(url, { values, steps }));
  }
}
