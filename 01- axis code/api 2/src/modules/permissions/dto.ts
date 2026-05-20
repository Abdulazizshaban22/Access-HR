import { IsOptional, IsString, IsInt, IsDateString, IsNumber } from 'class-validator';

export class CreatePermissionsDto {
  @IsString()
  employeeId: string;
  @IsDateString()
  date: string;
  @IsInt()
  hours: number;
  @IsString()
  reason: string;
  @IsString()
  status: string;
  @IsString()
  approverId: string;
}

export class UpdatePermissionsDto {
  @IsOptional()
  @IsString()
  employeeId?: string;
  @IsOptional()
  @IsDateString()
  date?: string;
  @IsOptional()
  @IsInt()
  hours?: number;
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
