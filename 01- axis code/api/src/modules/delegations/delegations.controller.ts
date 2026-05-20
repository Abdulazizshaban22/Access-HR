import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { DelegationsService } from './delegations.service';
import { CreateDelegationsDto, UpdateDelegationsDto } from './dto';

@Controller('hr/delegations')
export class DelegationsController {
  constructor(private service: DelegationsService) { }

  @Get()
  list() { return this.service.list(); }

  @Get(':id')
  get(@Param('id') id: string) { return this.service.get(id); }

  @Post()
  create(@Body() dto: CreateDelegationsDto) { return this.service.create(dto); }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDelegationsDto) { return this.service.update(id, dto); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.service.remove(id); }
}
