import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { CreateLeavesDto, UpdateLeavesDto } from './dto';

@Controller('hr/leaves')
export class LeavesController {
  constructor(private service: LeavesService) { }

  @Get()
  list() { return this.service.list(); }

  @Get(':id')
  get(@Param('id') id: string) { return this.service.get(id); }

  @Post()
  create(@Body() dto: CreateLeavesDto) { return this.service.create(dto); }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLeavesDto) { return this.service.update(id, dto); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.service.remove(id); }
}
