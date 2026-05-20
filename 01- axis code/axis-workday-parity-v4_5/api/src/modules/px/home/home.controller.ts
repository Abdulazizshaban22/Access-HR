
// api/src/modules/px/home/home.controller.ts
import { Controller, Get } from '@nestjs/common'
@Controller('px/home')
export class PxHomeController{
  @Get('cards'){
    return [
      { id:'c_att', title:'الحضور اليوم', value:'متواجد', action:'/attendance' },
      { id:'c_tasks', title:'مهام اليوم', value:3, action:'/planner' },
      { id:'c_alerts', title:'تنبيهات الامتثال', value:1, action:'/compliance' },
      { id:'c_learning', title:'مهارة مقترحة', value:'Analytics', action:'/learning' },
    ]
  }
}
