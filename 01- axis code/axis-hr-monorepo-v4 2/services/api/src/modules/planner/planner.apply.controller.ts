
import { Controller, Post, Body } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

@Controller('hr/planner')
export class PlannerApplyController {
  constructor(private prisma: PrismaService){}

  @Post('apply')
  async apply(@Body() b: any){
    const assignment = b.assignment as Array<{employee:string, shift:string}>
    if(!Array.isArray(assignment)) return { ok:false, msg:'invalid assignment' }
    for(const a of assignment){
      try{
        await this.prisma.task.update({ where: { id: a.shift }, data: { assigneeId: a.employee } })
      }catch(e){}
    }
    return { ok:true, count: assignment.length }
  }
}
