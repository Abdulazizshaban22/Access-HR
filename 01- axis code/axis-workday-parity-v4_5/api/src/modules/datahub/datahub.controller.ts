
// api/src/modules/datahub/datahub.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Dataset = { id:string, name:string, schema:any, rows:any[] }
const hub: Dataset[] = []
@Controller('datahub')
export class DataHubController{
  @Get() all(){ return hub.map(d=>({id:d.id, name:d.name, rows:d.rows.length})) }
  @Post('ingest') ingest(@Body() d:Dataset){ hub.push(d); return { ok:true } }
  @Post('query') query(@Body() q:{ datasetId:string, filter?:any }){
    const d = hub.find(x=>x.id===q.datasetId); if(!d) return { ok:false, error:'not-found' }
    // naive filter: { field:value }
    const rows = q.filter? d.rows.filter(r=> Object.keys(q.filter).every(k=> r[k]===q.filter[k])) : d.rows
    return { ok:true, rows }
  }
}
