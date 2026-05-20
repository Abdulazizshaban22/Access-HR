import { IsOptional, IsString, IsInt, IsDateString, IsNumber } from 'class-validator';

export class CreateLeavesDto {
  @IsString()
  employeeId: string;
  @IsString()
  type: string;
  @IsDateString()
  start: string;
  @IsDateString()
  end: string;
  @IsInt()
  days: number;
  @IsString()
  reason: string;
  @IsString()
  status: string;
  @IsString()
  approverId: string;
}

export class UpdateLeavesDto {
  @IsOptional()
  @IsString()
  employeeId?: string;
  @IsOptional()
  @IsString()
  type?: string;
  @IsOptional()
  @IsDateString()
  start?: string;
  @IsOptional()
  @IsDateString()
  end?: string;
  @IsOptional()
  @IsInt()
  days?: number;
  @IsOptional()
  @IsString()
  reason?: string;
  @IsOptional()
  @IsString()
  status?: string;
  @IsOptional()
  @IsString()
  approverId?: string;
}
