import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { hungarian } from '../../lib/assign';

function parseSkills(csv?: string): string[] { return (csv||'').split(',').map(s=>s.trim()).filter(Boolean); }

@Injectable()
export class PlannerService {
  constructor(private prisma: PrismaService) {}

  list() { return this.prisma.task.findMany({ orderBy: [{priority:'asc'},{dueDate:'asc'}] }); }

  async autoAssign() {
    const employees = await this.prisma.employee.findMany({ include: { reviews:true } });
    const tasks = await this.prisma.task.findMany({ where: { status: { in: ['backlog','doing'] } } });
    if (!employees.length || !tasks.length) throw new BadRequestException('Need employees and tasks');

    const nWorkers = employees.length;
    const nJobs = tasks.length;
    const cost:number[][] = Array.from({length:nWorkers}, ()=> Array(nJobs).fill(0));

    for(let i=0;i<nWorkers;i++){
      const e = employees[i];
      for(let j=0;j<nJobs;j++){
        const t = tasks[j];
        let c = 10; // base cost
        // skill penalty if required skills not in employee grade (placeholder logic)
        const req = parseSkills(t.skills);
        if (req.length) {
          // simple heuristic: if grade/skills mismatch, add penalty
          if(!e.grade) c += 5;
        }
        // priority reduces cost (higher priority => prefer assignment)
        c -= Math.max(0, (4 - (t.priority||3)));
        // nearing due date reduces cost
        c -= t.dueDate ? 1 : 0;
        cost[i][j] = Math.max(0, c);
      }
    }

    const assignment = hungarian(cost);
    // write back
    const updates = [];
    for(let i=0;i<assignment.length;i++){
      const taskIdx = assignment[i];
      if (tasks[taskIdx]) updates.push(
        this.prisma.task.update({ where: { id: tasks[taskIdx].id }, data: { assigneeId: employees[i].id, status: 'doing' } })
      );
    }
    await this.prisma.$transaction(updates);
    return { assigned: updates.length };
  }
}
